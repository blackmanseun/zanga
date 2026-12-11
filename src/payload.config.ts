import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import type { Plugin } from 'payload'
import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { payloadCloudinaryPlugin } from '@jhb.software/payload-cloudinary-plugin'
import { s3Storage } from '@payloadcms/storage-s3'
import { isR2Configured, r2Endpoint, R2_BUCKET } from './lib/r2'
import { Authors } from './collections/Authors'
import { Categories } from './collections/Categories'
import { ContactEnquiries } from './collections/ContactEnquiries'
import { DemoRequests } from './collections/DemoRequests'
import { Insights } from './collections/Insights'
import { Media } from './collections/Media'
import { Orders } from './collections/Orders'
import { PartnerApplications } from './collections/PartnerApplications'
import { Partners } from './collections/Partners'
import { Posts } from './collections/Posts'
import { Products } from './collections/Products'
import { ProtectedMedia } from './collections/ProtectedMedia'
import { ReportRequests } from './collections/ReportRequests'
import { Resources } from './collections/Resources'
import { ScorecardResults } from './collections/ScorecardResults'
import { TeamMembers } from './collections/TeamMembers'
import { Users } from './collections/Users'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

const allowedOrigins = [
  serverURL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
].filter(Boolean) as string[]

// Base plugins; the R2 storage adapter is added only when R2 is configured,
// otherwise protected-media stays on local-disk storage (dev fallback).
const plugins: Plugin[] = [
  payloadCloudinaryPlugin({
    collections: {
      media: true,
    },
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!,
    credentials: {
      apiKey: process.env.CLOUDINARY_API_KEY!,
      apiSecret: process.env.CLOUDINARY_API_SECRET!,
    },
    folder: 'zanga-media',
    useFilename: true,
  }),
]

if (isR2Configured()) {
  plugins.push(
    s3Storage({
      collections: {
        'protected-media': true,
      },
      bucket: R2_BUCKET,
      config: {
        region: 'auto',
        endpoint: r2Endpoint(),
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID as string,
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY as string,
        },
        forcePathStyle: true,
      },
    }),
  )
}

export default buildConfig({
  serverURL,

  admin: {
    user: Users.slug,
    theme: 'light',
    meta: {
      titleSuffix: '- Zanga portal',
      icons: [{ rel: 'icon', type: 'image/png', url: '/images/zanga-logo.png' }],
    },
    components: {
      graphics: {
        Logo: '@/components/admin/Logo#Logo',
        Icon: '@/components/admin/Icon#Icon',
      },
      afterNavLinks: ['@/components/admin/NavLinks#NavLinks'],
      beforeDashboard: [
        '@/components/admin/DashboardCards#DashboardCards',
        '@/components/admin/DashboardPartnersGroup#DashboardPartnersGroup',
      ],
      beforeLogin: [
        '@/components/admin/LoginHeading#LoginHeading',
        '@/components/admin/ShowPasswordToggle#ShowPasswordToggle',
      ],
      providers: ['@/components/admin/AuthChrome#AuthChrome'],
      views: {
        partnerApprovals: {
          Component: '@/components/admin/PartnerApprovals#PartnerApprovals',
          path: '/partner-approvals',
        },
        catalogue: {
          Component: '@/components/admin/Catalogue#Catalogue',
          path: '/catalogue',
        },
        bulkImport: {
          Component: '@/components/admin/BulkImport#BulkImport',
          path: '/bulk-import',
        },
        organizations: {
          Component: '@/components/admin/Organizations#Organizations',
          path: '/organizations',
        },
        addPartner: {
          Component: '@/components/admin/AddPartner#AddPartner',
          path: '/add-partner',
        },
        partnersManage: {
          Component: '@/components/admin/Partners#PartnersManage',
          path: '/partners-list',
        },
      },
    },
  },

  collections: [
    Posts,
    Authors,
    Categories,
    DemoRequests,
    PartnerApplications,
    ContactEnquiries,
    ReportRequests,
    ScorecardResults,
    Partners,
    Resources,
    Insights,
    Products,
    Orders,
    ProtectedMedia,
    Media,
    TeamMembers,
    Users,
  ],

  editor: lexicalEditor({}),

  plugins,

  secret: process.env.PAYLOAD_SECRET || '',

  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },

  db: mongooseAdapter({
    url: process.env.DATABASE_URI || '',
  }),

  cors: allowedOrigins,
  csrf: allowedOrigins,
})
