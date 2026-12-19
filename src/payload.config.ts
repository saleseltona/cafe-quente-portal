import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import { pt } from '@payloadcms/translations/languages/pt'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Authors } from './collections/Authors'
import { Categories } from './collections/Categories'
import { Tags } from './collections/Tags'
import { Municipalities } from './collections/Municipalities'
import { Posts } from './collections/Posts'
import { Approvals } from './collections/Approvals'
import { Ads } from './collections/Ads'
import { Sources } from './collections/Sources'
import { CollectedItems } from './collections/CollectedItems'
import { SocialPosts } from './collections/SocialPosts'
import { AutomationLogs } from './collections/AutomationLogs'
import { Settings } from './globals/Settings'
import { Home } from './globals/Home'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const useS3 = Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID)
const useBlob = !useS3 && Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Café Quente Redação' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  i18n: { supportedLanguages: { pt }, fallbackLanguage: 'pt' },
  collections: [Posts, Categories, Authors, Tags, Municipalities, Media, Approvals, CollectedItems, Sources, AutomationLogs, SocialPosts, Ads, Users],
  globals: [Home, Settings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    push: process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
  }),
  jobs: {
    // Publicações agendadas: a Vercel chama /api/payload-jobs/run pelo cron (ver vercel.json).
    autoRun: process.env.VERCEL ? undefined : [{ cron: '* * * * *', queue: 'default' }],
    access: {
      run: ({ req }) => {
        if (req.user) return true
        const auth = req.headers.get('authorization')
        return Boolean(process.env.CRON_SECRET) && auth === `Bearer ${process.env.CRON_SECRET}`
      },
    },
  },
  graphQL: { disable: true },
  sharp,
  plugins: useS3
    ? [
        s3Storage({
          collections: { media: true },
          bucket: process.env.S3_BUCKET!,
          config: {
            endpoint: process.env.S3_ENDPOINT,
            region: process.env.S3_REGION || 'us-east-1',
            forcePathStyle: true,
            credentials: {
              accessKeyId: process.env.S3_ACCESS_KEY_ID!,
              secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
            },
          },
        }),
      ]
    : useBlob
      ? [vercelBlobStorage({ collections: { media: true }, token: process.env.BLOB_READ_WRITE_TOKEN! })]
      : [],
})
