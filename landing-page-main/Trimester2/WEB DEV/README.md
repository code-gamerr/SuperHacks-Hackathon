# ProfitPilot - AI-Driven Profitability Dashboard

![ProfitPilot Logo](https://img.shields.io/badge/Powered%20by-AWS-FF9900?style=for-the-badge&logo=amazon-aws)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## 🧠 About

**ProfitPilot** is an AWS-powered unified dashboard for Managed Service Providers (MSPs) that helps analyze client profitability, monitor budgets, optimize software usage, and provide AI-driven financial growth recommendations.

## ✨ Features

- **🏠 Landing Page**: Beautiful hero section with animated dashboard preview
- **🔐 Authentication**: Login and Sign Up pages with AWS Cognito branding
- **📊 Demo Dashboard**: Interactive demo with stats, charts, and activity feed
- **📚 Documentation**: Comprehensive guides with expandable accordion sections
- **ℹ️ About Page**: Company story, values, timeline, and team showcase
- **💬 Support Center**: Contact form, FAQs, and multiple support options
- **🎨 Responsive Design**: Beautiful, dark-themed UI with glass morphism effects
- **✨ Smooth Animations**: Professional animations powered by Framer Motion
- **🎯 Interactive Sidebar**: Hover-expandable navigation with all page links

## 💻 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Components**: Shadcn/UI inspired components

## 📁 Project Structure

```
ProfitPilot/
├── app/
│   ├── layout.tsx          # Root layout with providers
│   ├── page.tsx            # Landing page
│   ├── login/              # Login page
│   ├── signup/             # Signup page
│   ├── demo/               # Demo dashboard
│   ├── documentation/      # Documentation page
│   ├── about/              # About page
│   ├── support/            # Support page
│   └── globals.css         # Global styles and animations
├── components/
│   ├── ui/
│   │   ├── Button.tsx      # Reusable button component
│   │   └── Card.tsx        # Reusable card component
│   ├── providers/
│   │   └── SidebarProvider.tsx  # Sidebar state management
│   ├── Features.tsx        # Feature cards section
│   ├── Footer.tsx          # Footer with links
│   ├── Hero.tsx            # Hero section with CTA
│   ├── Loader.tsx          # Loading animation
│   ├── ParticleBackground.tsx  # Animated particles
│   └── Sidebar.tsx         # Hover-expandable sidebar navigation
├── lib/
│   └── utils.ts            # Utility functions
├── public/                 # Static assets
├── next.config.mjs         # Next.js configuration
├── tailwind.config.ts      # Tailwind configuration
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Run the development server:**

```bash
npm run dev
```

3. **Open your browser:**

Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

```bash
npm run build
npm start
```

## 🎨 Key Features Explained

### Landing Page

- **Hero Section**: Animated logo reveal with tagline and gradient background
- **CTA Buttons**: Three action buttons (Launch Dashboard, Learn More, Login)
- **Dashboard Preview**: Mockup with animated stats cards
- **AWS Badge**: Highlighting AI-powered features

### Sidebar Navigation

- **Auto-collapse**: Automatically collapses after 3 seconds of inactivity
- **Icon-only mode**: Shows only icons by default
- **Smooth expansion**: Expands on hover to show labels
- **3D hover effects**: Icons rotate on hover
- **Responsive**: Hidden on mobile with hamburger menu

### Animations

- **Loading Screen**: ProfitPilot logo morphs with spring animation
- **Page Transitions**: Smooth fade-in effects
- **Scroll Animations**: Feature cards slide up on scroll
- **Particle Background**: Animated particles with connections
- **Hover Effects**: Gradient glows and scale transforms

### Theme

- **Dark Mode**: Enterprise SaaS aesthetic
- **Gradients**: Blue-purple AWS-style accents
- **Glass Morphism**: Frosted glass effect for cards
- **Glow Effects**: Subtle neon glows on interactive elements

## 🔧 Customization

### Colors

Edit `tailwind.config.ts` to customize the color scheme:

```typescript
colors: {
  primary: "hsl(var(--primary))",
  // Add your colors
}
```

### Animations

Modify animation durations in `app/globals.css`:

```css
@keyframes float {
  /* Customize animation */
}
```

### Content

Update feature cards in `components/Features.tsx`:

```typescript
const features = [
  {
    icon: YourIcon,
    title: "Your Feature",
    description: "Your description",
    gradient: "from-blue-600 to-cyan-600",
  },
];
```

## 📦 Dependencies

### Core
- `next`: ^14.2.0
- `react`: ^18.3.1
- `typescript`: ^5.4.0

### UI & Styling
- `tailwindcss`: ^3.4.0
- `framer-motion`: ^11.0.0
- `lucide-react`: ^0.390.0
- `class-variance-authority`: ^0.7.0
- `clsx`: ^2.1.0
- `tailwind-merge`: ^2.3.0

## 🌐 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Deploy with one click

### Other Platforms

The app can be deployed on any platform that supports Next.js:
- AWS Amplify
- Netlify
- Railway
- DigitalOcean

## 📝 Environment Variables

Create a `.env.local` file for environment-specific configurations:

```env
NEXT_PUBLIC_API_URL=your_api_url
NEXT_PUBLIC_AWS_REGION=us-east-1
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- AWS for cloud infrastructure inspiration
- Shadcn/UI for component design patterns
- Framer Motion for animation capabilities
- Vercel for Next.js framework

## 📧 Contact

For questions or support, please reach out to:
- Email: support@profitpilot.app
- Website: https://profitpilot.app

---

**Built with ❤️ for MSPs worldwide**
