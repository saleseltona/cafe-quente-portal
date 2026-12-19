"""
Coletor de fontes do Café Quente (Fase 4).

Lê as fontes ativas cadastradas no painel (coleção "sources"), busca os itens de
RSS/Atom, descarta duplicatas por URL e por hash do título e grava cada item novo
na fila "Notícias recebidas" com situação "novo". Nada é publicado aqui.

A análise por IA (editoria, município, resumo, títulos, pontos a confirmar) roda em
um segundo passo, quando o provedor de IA for escolhido e a chave configurada.

Variáveis de ambiente:
  CMS_URL         endereço do portal, ex.: https://cafequente.vercel.app
  CMS_API_KEY     chave de API do usuário de automação (perfil Editor-chefe)
"""
from __future__ import annotations

import hashlib
import os
import re
import sys
import time
import unicodedata
from datetime import datetime, timezone
from urllib.parse import urlsplit, urlunsplit

import feedparser
import httpx

CMS_URL = os.environ.get("CMS_URL", "http://localhost:3000").rstrip("/")
API_KEY = os.environ.get("CMS_API_KEY", "")
UA = "CafeQuenteBot/1.0 (+coleta de fontes autorizadas)"
TIMEOUT = 20


def headers() -> dict[str, str]:
    return {"Authorization": f"users API-Key {API_KEY}", "Content-Type": "application/json"}


def normalize_url(url: str) -> str:
    parts = urlsplit(url.strip())
    query = "&".join(p for p in parts.query.split("&") if p and not p.startswith("utm_"))
    return urlunsplit((parts.scheme.lower(), parts.netloc.lower(), parts.path.rstrip("/"), query, ""))


def title_hash(title: str) -> str:
    t = unicodedata.normalize("NFD", title.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = re.sub(r"[^a-z0-9 ]+", " ", t)
    t = " ".join(w for w in t.split() if len(w) > 2)
    return hashlib.sha256(t.encode()).hexdigest()[:32]


def cms_get(client: httpx.Client, path: str, params: dict) -> dict:
    r = client.get(f"{CMS_URL}/api/{path}", params=params, headers=headers())
    r.raise_for_status()
    return r.json()


def exists(client: httpx.Client, url: str, h: str) -> bool:
    data = cms_get(client, "collected-items", {"where[or][0][url][equals]": url, "where[or][1][contentHash][equals]": h, "limit": 1, "depth": 0})
    return data.get("totalDocs", 0) > 0


def log(client: httpx.Client, level: str, message: str, data: dict | None = None, ms: int | None = None) -> None:
    client.post(f"{CMS_URL}/api/automation-logs", headers=headers(), json={"service": "coleta", "level": level, "message": message, "data": data or {}, "durationMs": ms})


def collect_source(client: httpx.Client, source: dict) -> tuple[int, int]:
    resp = client.get(source["url"], headers={"User-Agent": UA}, follow_redirects=True)
    resp.raise_for_status()
    feed = feedparser.parse(resp.content)
    new = dup = 0
    for entry in feed.entries[:30]:
        link = entry.get("link")
        title = (entry.get("title") or "").strip()
        if not link or not title:
            continue
        url = normalize_url(link)
        h = title_hash(title)
        if exists(client, url, h):
            dup += 1
            continue
        published = entry.get("published_parsed") or entry.get("updated_parsed")
        summary = re.sub(r"<[^>]+>", " ", entry.get("summary", ""))[:600].strip()
        payload = {
            "originalTitle": title[:300],
            "url": url,
            "source": source["id"],
            "status": "novo",
            "contentHash": h,
            "summary": summary or None,
            "suggestedCategory": (source.get("defaultCategory") or None),
            "publishedAtSource": datetime(*published[:6], tzinfo=timezone.utc).isoformat() if published else None,
        }
        r = client.post(f"{CMS_URL}/api/collected-items", headers=headers(), json=payload)
        if r.status_code < 300:
            new += 1
    return new, dup


def main() -> int:
    if not API_KEY:
        print("Defina CMS_API_KEY.", file=sys.stderr)
        return 1
    with httpx.Client(timeout=TIMEOUT) as client:
        sources = cms_get(client, "sources", {"where[active][equals]": "true", "limit": 100, "depth": 0})["docs"]
        for s in sources:
            if s.get("kind") != "rss":
                continue  # APIs e sites institucionais ganham coletores próprios na Fase 4.
            started = time.monotonic()
            try:
                new, dup = collect_source(client, s)
                status = f"{new} novos, {dup} já existentes"
                log(client, "info", f"{s['name']}: {status}", {"source": s["id"]}, int((time.monotonic() - started) * 1000))
            except Exception as exc:  # registra e segue para a próxima fonte
                status = f"erro: {exc}"[:200]
                log(client, "erro", f"{s['name']}: {status}", {"source": s["id"]})
            client.patch(f"{CMS_URL}/api/sources/{s['id']}", headers=headers(), json={"lastRunAt": datetime.now(timezone.utc).isoformat(), "lastStatus": status})
            print(s["name"], "→", status)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
