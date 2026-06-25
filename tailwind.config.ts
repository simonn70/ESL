import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  		extend: {
  			fontFamily: {
  				'playfair': ['Space Grotesk', 'sans-serif'],
  				'dm-sans': ['Plus Jakarta Sans', 'sans-serif'],
  			},
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			orange: {
  				DEFAULT: '#7C6CF7',
  				light: '#9588FF',
  				dark: '#6858EF'
  			},
  			cream: '#F6F7FC',
  			brown: '#21213A',
  			tan: '#E4E6F2',
  			brand: {
  				DEFAULT: '#7c6cf7',
  				600: '#6f5df6',
  				700: '#4c3ecf',
  				200: '#b8b0ff',
  				tint: '#f0edff'
  			},
  			surface: {
  				DEFAULT: '#f3f5f8',
  				subtle: '#f8fafc',
  				faint: '#fbfbfe',
  				page: '#eef0f8'
  			},
  			line: '#e3e5f1',
  			success: {
  				DEFAULT: '#137a45',
  				tint: '#dff7ea'
  			},
  			warning: {
  				DEFAULT: '#b7791f',
  				strong: '#81530e',
  				accent: '#f0b44d',
  				tint: '#fff2df'
  			},
  			info: {
  				DEFAULT: '#2058c7',
  				400: '#5b7cff',
  				tint: '#e8f1ff',
  				wash: '#eef3ff',
  				text: '#3154d4'
  			},
  			danger: {
  				tint: '#fff1f1'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		animation: {
  			'marquee': 'marquee 25s linear infinite',
  			'fade-in': 'fadeIn 0.5s ease-in-out',
  			'slide-up': 'slideUp 0.5s ease-out'
  		},
  		keyframes: {
  			marquee: {
  				'0%': { transform: 'translateX(0%)' },
  				'100%': { transform: 'translateX(-100%)' }
  			},
  			fadeIn: {
  				'0%': { opacity: '0' },
  				'100%': { opacity: '1' }
  			},
  			slideUp: {
  				'0%': { transform: 'translateY(20px)', opacity: '0' },
  				'100%': { transform: 'translateY(0)', opacity: '1' }
  			}
  		}
  	}
  },
  plugins: [tailwindcssAnimate],
};
export default config;
