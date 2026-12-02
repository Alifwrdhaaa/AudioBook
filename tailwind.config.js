import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.{js,jsx}',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Nunito', ...defaultTheme.fontFamily.sans],
                display: ['Fredoka', ...defaultTheme.fontFamily.sans],
                reading: ['Lexend', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                primary: '#4F46E5', // Keep for legacy / admin
                secondary: '#06B6D4',
                success: '#22C55E',
                warning: '#F59E0B',
                background: '#F8FAFC',
                'duo-green': '#58CC02',
                'duo-green-dark': '#46A302',
                'duo-blue': '#1CB0F6',
                'duo-blue-dark': '#1899D6',
                'duo-yellow': '#FFC800',
                'duo-yellow-dark': '#D7A800',
                'duo-red': '#FF4B4B',
                'duo-red-dark': '#E53935',
                'duo-gray': '#E5E5E5',
                'duo-gray-dark': '#CECECE',
                sb: {
                    paper: '#FAF8F3',
                    sand: '#F3EFE6',
                    ink: '#18222F',
                    slate: '#475569',
                    forest: '#167A4B',
                    forestLight: '#ECFDF5',
                    forestText: '#065F46',
                    forestBorder: '#1E8E5A',
                    forestDark: '#0F5434',
                    cobalt: '#2563EB',
                    cobaltLight: '#EFF6FF',
                    cobaltText: '#1E40AF',
                    cobaltDark: '#1E3A8A',
                    amber: '#F59E0B',
                    amberLight: '#FEF3C7',
                    amberText: '#92400E',
                    amberDark: '#B45309',
                    coral: '#E11D48',
                    coralLight: '#FFF1F2',
                    coralText: '#9F1239',
                    coralDark: '#881337',
                },
            },
            boxShadow: {
                tactile: '0 4px 0 0 #18222F',
                'tactile-sm': '0 2px 0 0 #18222F',
                'tactile-forest': '0 4px 0 0 #0F5434',
                'tactile-cobalt': '0 4px 0 0 #1E3A8A',
                'tactile-amber': '0 4px 0 0 #B45309',
                'tactile-coral': '0 4px 0 0 #881337',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                wiggle: {
                    '0%, 100%': { transform: 'rotate(-3deg)' },
                    '50%': { transform: 'rotate(3deg)' },
                },
                'bounce-in': {
                    '0%': { transform: 'scale(0.5)', opacity: '0' },
                    '60%': { transform: 'scale(1.05)', opacity: '1' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                'slide-up': {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                'pop': {
                    '0%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.2)' },
                    '100%': { transform: 'scale(1)' },
                },
                'eq-bar': {
                    '0%, 100%': { transform: 'scaleY(0.35)' },
                    '50%': { transform: 'scaleY(1)' },
                },
            },
            animation: {
                float: 'float 3s ease-in-out infinite',
                wiggle: 'wiggle 1s ease-in-out infinite',
                'bounce-in': 'bounce-in 0.5s cubic-bezier(0.68, -0.55, 0.26, 1.55)',
                'slide-up': 'slide-up 0.4s ease-out forwards',
                'pop': 'pop 0.3s ease-in-out',
                'eq-bar': 'eq-bar 0.75s ease-in-out infinite',
            },
        },
    },

    plugins: [forms],
};
