'use client';

import { Box, Container, Typography, alpha, useTheme } from '@mui/material';

import Navigation from '@/components/sections/NavigationClient';
import ProductGrid from '@/components/catalogue/ProductGrid';
import FilterBar from '@/components/catalogue/FilterBar';
import SubCategoryNav from '@/components/catalogue/SubCategoryNav';
import BookAppointmentButton from '@/components/catalogue/BookAppointmentButton';
import { INDICATIVE_PRICE_DISCLAIMER } from '@/lib/pricing';
import type { PricedProduct } from '@/lib/catalogue';
import type { Category } from '@/types/database';

interface CategoryClientProps {
  category: Category;
  products: PricedProduct[];
  subCategories: Category[];
  // Rendered on the server by the page, because the footer reads server-only settings.
  footer: React.ReactNode;
}

export default function CategoryClient({ category, products, subCategories, footer }: CategoryClientProps) {
  const theme = useTheme();

  const words = category.name.trim().split(' ');
  const leading = words.slice(0, -1).join(' ');
  const last = words[words.length - 1];

  return (
    <Box sx={{ bgcolor: 'background.default', minHeight: '100vh' }}>
      <Navigation />

      <Container component="main" maxWidth="lg" sx={{ pt: 20, pb: 12, px: 3 }}>
        <Box component="header" sx={{ mb: 8 }}>
          <Typography
            variant="overline"
            sx={{
              display: 'block',
              mb: 1,
              color: 'primary.main',
              letterSpacing: '0.2em',
            }}
          >
            {category.hero_eyebrow || 'Collection'}
          </Typography>

          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: '2.5rem', md: '3.5rem' },
              color: 'text.primary',
              fontFamily: 'var(--font-playfair-display), serif',
            }}
          >
            {leading && `${leading} `}
            <Box component="em" className="text-gradient-gold" sx={{ fontStyle: 'normal' }}>
              {last}
            </Box>
          </Typography>

          <Box sx={{ width: 56, height: 1, bgcolor: 'primary.main', mt: 3 }} />

          {category.description && (
            <Typography
              sx={{ color: 'text.secondary', mt: 3, maxWidth: 640, lineHeight: 1.8, fontSize: '0.95rem' }}
            >
              {category.description}
            </Typography>
          )}

          {products.length > 0 && (
            <Typography sx={{ color: 'text.secondary', fontSize: '0.75rem', mt: 2 }}>
              {INDICATIVE_PRICE_DISCLAIMER}
            </Typography>
          )}
        </Box>

        {subCategories.length > 0 && (
          <SubCategoryNav parentSlug={category.slug} items={subCategories} />
        )}

        <FilterBar
          occasions={[...new Set(products.flatMap((p) => p.occasion ?? []))].sort()}
          genders={[...new Set(products.map((p) => p.gender).filter(Boolean) as string[])].sort()}
          karats={[...new Set(products.map((p) => p.karat).filter(Boolean) as string[])].sort()}
          resultCount={products.length}
        />

        <h2 className="sr-only">{category.name} designs</h2>
        <ProductGrid products={products} />

        <Box
          component="section"
          sx={{
            mt: 10,
            pt: 8,
            borderTop: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
            textAlign: 'center',
          }}
        >
          <Typography
            variant="h2"
            sx={{
              fontSize: { xs: '1.5rem', md: '1.9rem' },
              color: 'text.primary',
              fontFamily: 'var(--font-playfair-display), serif',
              mb: 2,
            }}
          >
            See them in person
          </Typography>
          <Typography
            sx={{
              color: 'text.secondary',
              maxWidth: 520,
              mx: 'auto',
              mb: 4,
              lineHeight: 1.8,
              fontSize: '0.9rem',
            }}
          >
            Jewellery is best judged in the hand. Book a private viewing at our Coimbatore store and our
            team will have pieces ready for you.
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <BookAppointmentButton />
          </Box>
        </Box>
      </Container>

      {footer}
    </Box>
  );
}
