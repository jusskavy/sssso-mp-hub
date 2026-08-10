import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, getTranslations } from 'next-intl/server'
import { Inter, Noto_Sans_Devanagari } from 'next/font/google'
import { routing } from '@/i18n/routing'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import SkipLink from '@/components/layout/SkipLink'
import '@/app/globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-noto-devanagari',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
})

export async function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'site' })

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ssssomp.org'

  return {
    title: {
      default: `${t('name')} | ${t('tagline')}`,
      template: `%s | ${t('name')}`,
    },
    description: t('description'),
    metadataBase: new URL(siteUrl),
    openGraph: {
      type: 'website',
      locale: locale === 'hi' ? 'hi_IN' : 'en_IN',
      siteName: t('fullName'),
      title: `${t('name')} | ${t('tagline')}`,
      description: t('description'),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${t('name')} | ${t('tagline')}`,
      description: t('description'),
    },
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        'en-IN': `${siteUrl}/en`,
        'hi-IN': `${siteUrl}/hi`,
      },
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  // Validate locale
  if (!routing.locales.includes(locale as 'en' | 'hi')) {
    notFound()
  }

  const messages = await getMessages()

  return (
    <html lang={locale} className={`${inter.variable} ${notoDevanagari.variable}`}>
      <body className={locale === 'hi' ? 'font-devanagari' : 'font-sans'}>
        <NextIntlClientProvider messages={messages}>
          <SkipLink />
          <Header locale={locale} />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <Footer locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
