import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Box,
  Button,
  Container,
  CssBaseline,
  Divider,
  GlobalStyles,
  Stack,
  ThemeProvider,
  Typography,
  createTheme,
} from '@mui/material';
import heroMountainSun from '../assets/hero-mountain-sun.jpg';
import vasudhaHeadshot from '../assets/vasudha-headshot.jpg';
import capitalOneLogo from '../assets/logos/capital-one.svg';
import craLogo from '../assets/logos/cra-exact.png';
import deloitteLogo from '../assets/logos/deloitte.svg';
import iveyLogo from '../assets/logos/ivey.png';
import manulifeLogo from '../assets/logos/manulife.svg';
import uTorontoLogo from '../assets/logos/utoronto-exact.png';

const profile = {
  name: 'Vasudha Ananth',
  eyebrow: 'Strategy, transformation, and analytics',
  headline:
    'Strategy professional turning complex operations into clearer, smarter systems.',
  summary:
    'Vasudha works across consulting, financial services, and technology transformation, using analytics, stakeholder leadership, and digital delivery to improve business performance.',
  email: 'vananth.mba2027@ivey.ca',
  phone: '+1 647-376-5284',
  linkedin: 'https://www.linkedin.com/in/vasudha-ananth',
};

const experience = [
  {
    company: 'Capital One',
    mark: 'CO',
    logo: capitalOneLogo,
    accent: '#7a8fff',
    roles: [
      {
        title: 'Senior Product Strategy Analyst',
        group: 'Strategy and Analytics',
        date: '2025',
        body:
          'Optimized card portfolio profitability with SQL-driven analyses, improved CLIP offer strategy, and delivered recommendations that increased acquisition rates while reducing cost per acquisition.',
      },
    ],
  },
  {
    company: 'Deloitte',
    mark: 'D',
    logo: deloitteLogo,
    accent: '#8bcf7a',
    roles: [
      {
        title: 'Consultant',
        group: 'Technology and Transformation Consulting',
        date: '2022 - 2025',
        body:
          'Delivered enterprise-scale Salesforce, Oracle, and SAP S/4HANA Cloud implementations, managed client relationships, designed AI-powered KPI dashboards, and led Agile execution for on-time milestone delivery.',
      },
    ],
  },
  {
    company: 'Manulife',
    mark: 'M',
    logo: manulifeLogo,
    accent: '#79c6b7',
    roles: [
      {
        title: 'Enterprise Technology Strategy Analyst',
        group: 'IT Services',
        date: 'Aug 2021 - Dec 2021',
        body:
          'Partnered with business units across Canada to model technology spend, assess application utilization, and shape multi-year roadmaps for architecture, infrastructure, modernization, and governance.',
      },
      {
        title: 'Global Operations Strategy Analyst',
        group: 'Global Wealth & Asset Management',
        date: 'Jan 2021 - Apr 2021',
        body:
          'Built PowerBI dashboards, consolidated finance and operations data for forecasting, and prepared performance reporting on global contact centre operations.',
      },
    ],
  },
  {
    company: 'University of Toronto',
    mark: 'UT',
    logo: uTorontoLogo,
    accent: '#9ab7ff',
    roles: [
      {
        title: 'Associate Project Coordinator',
        group: 'Faculty of Management',
        date: '2020 - 2022',
        body:
          'Led logistics and budgets for networking events, graduation ceremonies, and workshops while improving student-experience planning through structured feedback and tracking systems.',
      },
    ],
  },
  {
    company: 'Canada Revenue Agency',
    mark: 'CRA',
    logo: craLogo,
    accent: '#e9b4c8',
    roles: [
      {
        title: 'Business Intelligence Analyst',
        group: 'National Leads Centre',
        date: 'Jan 2020 - May 2020',
        body:
          'Analyzed large datasets to surface tax evasion patterns, supported audit targeting, developed quality assurance protocols, and synthesized weekly briefs for senior management.',
      },
    ],
  },
];

const education = [
  {
    school: 'Ivey Business School at Western University',
    degree: 'Master of Business Administration',
    date: 'Feb 2026 - Mar 2027',
    mark: 'I',
    logo: iveyLogo,
    accent: '#235e47',
  },
  {
    school: 'University of Toronto',
    degree: "Bachelor's degree, Business Administration",
    date: 'Sep 2018 - Aug 2022',
    mark: 'UT',
    logo: uTorontoLogo,
    accent: '#9ab7ff',
  },
];

const pageContainerSx = {
  maxWidth: 1024,
  px: { xs: 3, sm: 3 },
};

const navItems = [
  { label: 'About', id: 'about', href: '/#about' },
  { label: 'Experience', id: 'experience', href: '/#experience' },
  { label: 'Resume', id: 'resume', href: '/resume' },
];

const theme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#fffaf7',
      paper: '#ffffff',
    },
    primary: {
      main: '#344b63',
    },
    secondary: {
      main: '#d8839f',
    },
    text: {
      primary: '#142033',
      secondary: '#667085',
    },
    divider: 'rgba(52, 75, 99, 0.12)',
  },
  typography: {
    fontFamily:
      'Geist, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontWeight: 400,
      letterSpacing: 0,
      lineHeight: 1.08,
    },
    h2: {
      fontWeight: 720,
      letterSpacing: 0,
      lineHeight: 1.12,
    },
    h3: {
      fontWeight: 650,
      letterSpacing: 0,
      lineHeight: 1.2,
    },
    body1: {
      letterSpacing: 0,
    },
    body2: {
      letterSpacing: 0,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 760,
          letterSpacing: 0,
          textTransform: 'none',
        },
      },
    },
  },
});

function useScrollFlowers() {
  useEffect(() => {
    const root = document.documentElement;

    const update = () => {
      const y = window.scrollY || 0;
      root.style.setProperty('--scroll-rot', `${y * 0.16}deg`);
      root.style.setProperty('--scroll-drift', `${Math.sin(y / 240) * 18}px`);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
}

function useActiveSection() {
  const [activeSection, setActiveSection] = useState('about');

  useEffect(() => {
    const update = () => {
      if (window.location.pathname === '/resume') {
        setActiveSection('resume');
        return;
      }

      const scrollMarker = window.scrollY + 150;
      let current = 'about';

      navItems.forEach(({ id }) => {
        if (id === 'resume') {
          return;
        }
        const section = document.getElementById(id);
        if (section && section.offsetTop <= scrollMarker) {
          current = id;
        }
      });

      setActiveSection(current);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('hashchange', update);
    };
  }, []);

  return activeSection;
}

function useHashScroll() {
  useEffect(() => {
    const scrollToHash = () => {
      const id = window.location.hash.slice(1);
      if (!id) {
        return;
      }

      window.requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({ block: 'start' });
      });
    };

    const timers = [0, 120, 450].map((delay) => window.setTimeout(scrollToHash, delay));
    window.addEventListener('hashchange', scrollToHash);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener('hashchange', scrollToHash);
    };
  }, []);
}

function SectionKicker({ children }) {
  return (
    <Typography
      component="p"
      sx={{
        color: '#a0a8b5',
        fontSize: 12,
        fontWeight: 650,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
      }}
    >
      {children}
    </Typography>
  );
}

function FlowerRails() {
  const sprigs = [
    ['left', 8, 1.05],
    ['left', 48, 0.92],
    ['left', 82, 1.12],
    ['right', 15, 1.02],
    ['right', 54, 1.16],
    ['right', 88, 0.96],
  ];

  return (
    <Box className="flower-rails" aria-hidden="true">
      {sprigs.map(([side, top, scale], index) => (
        <Box
          key={`${side}-${top}`}
          className={`botanical-sprig botanical-${side}`}
          sx={{
            top: `${top}%`,
            transform: `translateY(var(--scroll-drift)) rotate(calc(var(--scroll-rot) * ${
              side === 'left' ? 0.18 : -0.18
            } + ${index * 8}deg)) scale(${scale})`,
          }}
        >
          <svg viewBox="0 0 180 360" role="presentation" focusable="false">
            <path className="sprig-stem" d="M88 338C37 257 55 205 91 160c39-49 49-89 14-139" />
            <g className="sprig-leaves">
              <path d="M78 276C44 259 29 232 34 202c33 7 52 31 44 74Z" />
              <path d="M98 246c35-9 58-32 63-64-35 1-58 21-63 64Z" />
              <path d="M75 185C44 166 34 142 41 116c28 8 45 30 34 69Z" />
              <path d="M102 150c30-11 48-34 49-62-29 3-48 23-49 62Z" />
              <path d="M84 96C61 78 55 57 64 35c22 10 33 30 20 61Z" />
            </g>
            <g className="sprig-blossoms">
              <circle cx="66" cy="210" r="5" />
              <circle cx="151" cy="174" r="4" />
              <circle cx="42" cy="112" r="4" />
              <circle cx="121" cy="79" r="5" />
              <circle cx="91" cy="28" r="3.5" />
            </g>
          </svg>
        </Box>
      ))}
    </Box>
  );
}

function LogoMark({ src, name, fallback, accent }) {
  const showAccentInFront = name === 'Canada Revenue Agency';

  return (
    <Box
      sx={{
        width: { xs: 72, sm: 104 },
        height: { xs: 44, sm: 52 },
        flex: '0 0 auto',
        border: '1px solid rgba(52, 75, 99, 0.12)',
        borderRadius: 1.5,
        display: 'grid',
        placeItems: 'center',
        bgcolor: '#fff',
        boxShadow: '0 10px 24px rgba(52, 75, 99, 0.055)',
        color: '#253247',
        fontSize: fallback.length > 2 ? 10 : 15,
        fontWeight: 700,
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          inset: 'auto -10px -12px auto',
          width: 34,
          height: 34,
          borderRadius: '50%',
          bgcolor: accent,
          opacity: showAccentInFront ? 0.34 : 0.26,
          zIndex: showAccentInFront ? 2 : 0,
        },
      }}
    >
      {src ? (
        <Box
          component="img"
          src={src}
          alt={`${name} logo`}
          sx={{
            position: 'relative',
            display: 'block',
            zIndex: 1,
            maxWidth: '88%',
            maxHeight: '72%',
            objectFit: 'contain',
          }}
        />
      ) : (
        <Box component="span" sx={{ position: 'relative', zIndex: 1 }}>
          {fallback}
        </Box>
      )}
    </Box>
  );
}

function ExperienceRow({ item }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '116px minmax(0, 1fr)' },
        gap: { xs: 2, sm: 3 },
        py: { xs: 3, md: 3.2 },
      }}
    >
      <LogoMark
        src={item.logo}
        name={item.company}
        fallback={item.mark}
        accent={item.accent}
      />
      <Box>
        <Typography component="h3" variant="h3" sx={{ fontSize: 17, fontWeight: 650 }}>
          {item.company}
        </Typography>
        <Stack spacing={2} sx={{ mt: 1.2 }}>
          {item.roles.map((role) => (
            <Box key={`${item.company}-${role.title}`}>
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                gap={1}
                sx={{ alignItems: { xs: 'flex-start', md: 'baseline' } }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      color: '#263955',
                      fontSize: 16,
                      fontWeight: 520,
                      lineHeight: 1.25,
                    }}
                  >
                    {role.title}
                  </Typography>
                  <Typography sx={{ mt: 0.25, color: 'text.secondary', fontSize: 14 }}>
                    {role.group}
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    color: '#9aa5b5',
                    fontSize: 13,
                    flex: '0 0 auto',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {role.date}
                </Typography>
              </Stack>
              <Typography sx={{ mt: 0.8, color: '#6b7280', fontSize: 13.5, lineHeight: 1.6 }}>
                {role.body}
              </Typography>
            </Box>
          ))}
        </Stack>
      </Box>
    </Box>
  );
}

function EducationRow({ item }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: '116px minmax(0, 1fr)' },
        gap: { xs: 2, sm: 3 },
        py: { xs: 3, md: 3.2 },
      }}
    >
      <LogoMark
        src={item.logo}
        name={item.school}
        fallback={item.mark}
        accent={item.accent}
      />
      <Box>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          gap={1}
          sx={{ alignItems: { xs: 'flex-start', md: 'baseline' } }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography component="h3" variant="h3" sx={{ fontSize: 17, fontWeight: 650 }}>
              {item.school}
            </Typography>
            <Typography
              sx={{
                mt: 1,
                color: '#263955',
                fontSize: 16,
                fontWeight: 520,
                lineHeight: 1.25,
              }}
            >
              {item.degree}
            </Typography>
          </Box>
          <Typography
            sx={{
              color: '#9aa5b5',
              fontSize: 13,
              flex: '0 0 auto',
              whiteSpace: 'nowrap',
            }}
          >
            {item.date}
          </Typography>
        </Stack>
      </Box>
    </Box>
  );
}

function ResumePage() {
  return (
    <Container maxWidth={false} sx={pageContainerSx}>
      <Box
        component="section"
        sx={{
          py: { xs: 4, md: 5 },
          minHeight: 'calc(100vh - 56px)',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          gap={2}
          sx={{ mb: 2.5 }}
        >
          <Box>
            <SectionKicker>Resume</SectionKicker>
          </Box>
          <Button
            href="/vasudha-ananth-resume.pdf"
            target="_blank"
            rel="noreferrer"
            variant="outlined"
            sx={{ borderColor: 'rgba(17, 24, 39, 0.18)', color: '#111' }}
          >
            Open PDF
          </Button>
        </Stack>

        <Box
          className="resume-viewer"
          sx={{
            height: { xs: 'calc(100vh - 190px)', md: 'calc(100vh - 170px)' },
            overflowY: 'auto',
            border: '1px solid rgba(17, 24, 39, 0.1)',
            borderRadius: 2,
            bgcolor: '#f3f4f6',
            p: { xs: 1.5, sm: 3 },
            boxShadow: '0 18px 60px rgba(17, 24, 39, 0.08)',
          }}
        >
          <Box
            component="img"
            src="/vasudha-ananth-resume.png"
            alt="Vasudha Ananth resume"
            sx={{
              display: 'block',
              width: 'min(100%, 860px)',
              mx: 'auto',
              bgcolor: '#ffffff',
              borderRadius: 1,
              boxShadow: '0 10px 34px rgba(17, 24, 39, 0.12)',
            }}
          />
        </Box>
      </Box>
    </Container>
  );
}

function App() {
  useScrollFlowers();
  useHashScroll();
  const isResumePage = window.location.pathname === '/resume';
  const scrollActiveSection = useActiveSection();
  const activeSection = isResumePage ? 'resume' : scrollActiveSection;

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GlobalStyles
        styles={{
          ':root': {
            '--scroll-rot': '0deg',
            '--scroll-drift': '0px',
          },
          'html, body, #root': { minHeight: '100%' },
          '@font-face': {
            fontFamily: 'Geist',
            src: 'url("/fonts/geist-sans.woff2") format("woff2")',
            fontWeight: '100 900',
            fontStyle: 'normal',
            fontDisplay: 'swap',
          },
          html: { scrollBehavior: 'smooth' },
          body: {
            overflowX: 'hidden',
            background:
              'radial-gradient(circle at 14% 16%, rgba(232, 180, 200, 0.12), transparent 23rem), radial-gradient(circle at 86% 12%, rgba(158, 196, 184, 0.11), transparent 24rem), #ffffff',
          },
          '::selection': {
            background: '#f1c9d7',
            color: '#142033',
          },
          '.flower-rails': {
            pointerEvents: 'none',
            position: 'fixed',
            inset: 0,
            zIndex: 0,
            overflow: 'hidden',
          },
          '.botanical-sprig': {
            position: 'absolute',
            width: 180,
            height: 360,
            opacity: 0.2,
            transition: 'transform 140ms linear',
            willChange: 'transform',
          },
          '.botanical-sprig svg': {
            width: '100%',
            height: '100%',
            display: 'block',
            overflow: 'visible',
          },
          '.botanical-right svg': { transform: 'scaleX(-1)' },
          '.sprig-stem': {
            fill: 'none',
            stroke: '#9fb6ad',
            strokeWidth: 2.4,
            strokeLinecap: 'round',
            opacity: 0.62,
          },
          '.sprig-leaves path': {
            fill: '#d9e5df',
            stroke: '#9fb6ad',
            strokeWidth: 1.1,
            opacity: 0.72,
          },
          '.sprig-blossoms circle': {
            fill: '#f3b8c8',
            opacity: 0.72,
          },
          '.resume-viewer': {
            scrollbarWidth: 'thin',
            scrollbarColor: '#FD8E87 #f3f4f6',
          },
          '.resume-viewer::-webkit-scrollbar': {
            width: 10,
          },
          '.resume-viewer::-webkit-scrollbar-track': {
            background: '#f3f4f6',
            borderRadius: 999,
          },
          '.resume-viewer::-webkit-scrollbar-thumb': {
            background: '#FD8E87',
            borderRadius: 999,
            border: '3px solid #f3f4f6',
          },
          '.botanical-left': { left: 'max(-70px, calc((100vw - 1240px) / 2 - 116px))' },
          '.botanical-right': { right: 'max(-70px, calc((100vw - 1240px) / 2 - 116px))' },
          '@media (max-width: 900px)': {
            '.botanical-sprig': { width: 112, height: 224, opacity: 0.13 },
            '.botanical-left': { left: -60 },
            '.botanical-right': { right: -60 },
          },
          '@media (prefers-reduced-motion: reduce)': {
            html: { scrollBehavior: 'auto' },
            '.botanical-sprig': { transition: 'none' },
          },
        }}
      />
      <FlowerRails />

      <Box component="main" sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 5,
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            backdropFilter: 'blur(18px)',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Container maxWidth={false} sx={pageContainerSx}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ minHeight: 56 }}
            >
              <Typography
                component="a"
                href="/"
                sx={{
                  color: '#827f7f',
                  fontWeight: 400,
                  fontSize: { xs: 18, sm: 20 },
                  letterSpacing: 0,
                  textDecoration: 'none',
                  '&:hover': { color: '#111111' },
                }}
              >
                {profile.name}
              </Typography>
              <Stack
                component="nav"
                direction="row"
                spacing={{ xs: 1.3, sm: 3.5 }}
                sx={{ fontSize: { xs: 16, sm: 18 }, fontWeight: 400, color: '#827f7f' }}
              >
                {navItems.map(({ label, id, href }) => {
                  const isActive = activeSection === id;
                  return (
                  <Box
                    key={id}
                    component="a"
                    href={href}
                    sx={{
                      position: 'relative',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 1,
                      color: isActive ? '#111111' : '#827f7f',
                      textDecoration: 'none',
                      '&:hover': { color: '#111111' },
                    }}
                  >
                    <Box
                      component="span"
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        bgcolor: '#FD8E87',
                        opacity: isActive ? 1 : 0,
                        transform: isActive ? 'scale(1)' : 'scale(0.65)',
                        transition: 'opacity 180ms ease, transform 180ms ease',
                      }}
                    />
                    {label}
                  </Box>
                  );
                })}
              </Stack>
            </Stack>
          </Container>
        </Box>

        {isResumePage ? (
          <ResumePage />
        ) : (
          <>
        <Container maxWidth={false} sx={pageContainerSx}>
          <Box
            component="section"
            sx={{
              position: 'relative',
              minHeight: 'auto',
              pt: { xs: 7, sm: 10 },
              pb: { xs: 6, sm: 8 },
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) auto' },
              gap: { xs: 5, sm: 7, md: 9 },
              alignItems: 'start',
              overflow: 'hidden',
            }}
          >
            <Box
              component="img"
              src={heroMountainSun}
              alt=""
              aria-hidden="true"
              sx={{
                position: 'absolute',
                zIndex: 0,
                pointerEvents: 'none',
                userSelect: 'none',
                width: { xs: 520, sm: 680, md: 760 },
                maxWidth: { xs: '72vw', sm: '64vw', md: '58vw' },
                right: { xs: -72, sm: 78, md: 132 },
                bottom: { xs: 10, sm: -8, md: -18 },
                opacity: { xs: 0.2, sm: 0.34, md: 0.42 },
                mixBlendMode: 'multiply',
                WebkitMaskImage:
                  'radial-gradient(ellipse 76% 62% at 62% 62%, #000 42%, rgba(0,0,0,0.82) 60%, transparent 86%)',
                maskImage:
                  'radial-gradient(ellipse 76% 62% at 62% 62%, #000 42%, rgba(0,0,0,0.82) 60%, transparent 86%)',
              }}
            />
            <Box sx={{ maxWidth: 650, position: 'relative', zIndex: 1 }}>
              <Typography
                component="p"
                sx={{
                  color: '#22486b',
                  fontSize: { xs: 12, sm: 14 },
                  fontWeight: 520,
                  letterSpacing: '0.16em',
                  textTransform: 'uppercase',
                }}
              >
                {profile.eyebrow}
              </Typography>
              <Typography
                component="h1"
                variant="h1"
                sx={{
                  mt: 4,
                  maxWidth: 760,
                  fontFamily:
                    '"STIX Two Text", Georgia, "Times New Roman", serif',
                  fontSize: { xs: 42, sm: 54, md: 64 },
                  fontWeight: 400,
                  letterSpacing: '-0.01em',
                }}
              >
                {profile.name}
              </Typography>
              <Typography
                sx={{
                  mt: 3,
                  maxWidth: 650,
                  color: 'text.secondary',
                  fontSize: { xs: 19, sm: 22 },
                  lineHeight: 1.65,
                }}
              >
                {profile.headline}
              </Typography>
              <Stack direction="row" spacing={1.5} sx={{ mt: 4 }}>
                <Button
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  variant="contained"
                  disableElevation
                  sx={{ width: 54, height: 54, minWidth: 54, borderRadius: '50%', p: 0, fontSize: 22 }}
                >
                  in
                </Button>
                <Button
                  href={`mailto:${profile.email}`}
                  aria-label="Email"
                  variant="outlined"
                  sx={{ width: 54, height: 54, minWidth: 54, borderRadius: '50%', p: 0, fontSize: 21 }}
                >
                  @
                </Button>
              </Stack>
            </Box>
            <Box
                sx={{
                  justifySelf: { xs: 'start', sm: 'end' },
                  order: { xs: -1, sm: 0 },
                  position: 'relative',
                  zIndex: 1,
                width: { xs: 160, sm: 194, md: 240 },
                height: { xs: 160, sm: 194, md: 240 },
                mt: { xs: 0, sm: 2 },
                borderRadius: 3,
                overflow: 'hidden',
                border: '1px solid rgba(17, 24, 39, 0.08)',
                boxShadow: '0 1px 2px rgba(17, 24, 39, 0.08)',
                bgcolor: '#eef2f7',
              }}
            >
              <Box
                component="img"
                src={vasudhaHeadshot}
                alt="Vasudha Ananth"
                sx={{
                  display: 'block',
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center center',
                }}
              />
            </Box>
          </Box>
        </Container>

        <Box sx={{ bgcolor: '#f9fafb', borderY: '1px solid', borderColor: 'divider' }}>
          <Container maxWidth={false} sx={pageContainerSx}>
            <Box id="about" component="section" sx={{ py: { xs: 7, md: 8 }, scrollMarginTop: 76 }}>
              <SectionKicker>About</SectionKicker>
              <Typography sx={{ mt: 4, maxWidth: 800, color: '#374151', fontSize: 17, lineHeight: 1.75 }}>
                {profile.summary}
              </Typography>
              <Typography sx={{ mt: 2.5, maxWidth: 800, color: '#374151', fontSize: 17, lineHeight: 1.75 }}>
                Her work spans enterprise implementations, product strategy, business intelligence, and operations planning. She is especially strong at bringing structure to ambiguous business problems, connecting analytical detail to executive decisions, and keeping cross-functional teams moving.
              </Typography>
            </Box>
          </Container>
        </Box>

        <Container maxWidth={false} sx={pageContainerSx}>
          <Box
            id="experience"
            component="section"
            sx={{ py: { xs: 7, md: 8 }, scrollMarginTop: 76 }}
          >
            <SectionKicker>Experience</SectionKicker>
            <Divider sx={{ mt: 4 }} />
            {experience.map((item) => (
              <Box key={item.company}>
                <ExperienceRow item={item} />
                <Divider />
              </Box>
            ))}
          </Box>

          <Box
            component="section"
            sx={{
              pt: { xs: 5, md: 6 },
              pb: { xs: 7, md: 8 },
            }}
          >
            <SectionKicker>Education</SectionKicker>
            <Divider sx={{ mt: 4 }} />
            {education.map((item) => (
              <Box key={item.school}>
                <EducationRow item={item} />
                <Divider />
              </Box>
            ))}
          </Box>
        </Container>

          </>
        )}
      </Box>
    </ThemeProvider>
  );
}

const container = document.getElementById('root');
const root = window.__vasudhaRoot || createRoot(container);
window.__vasudhaRoot = root;
root.render(<App />);
