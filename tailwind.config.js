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
                sans: ['Nunito', 'Plus Jakarta Sans', ...defaultTheme.fontFamily.sans],
                nunito: ['Nunito', ...defaultTheme.fontFamily.sans],
                display: ['Fredoka', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                canva: {
                    canvas: '#EBF7F3',
                    border: '#D9ECE6',
                    ink: '#1E293B',
                    muted: '#475569',
                    green: '#288453',
                    greenBright: '#3AA76D',
                    greenDark: '#1C623D',
                    blue: '#1C64C2',
                    blueBright: '#2277E0',
                    blueDark: '#144B94',
                    yellow: '#F4BE37',
                    yellowDark: '#C9961A',
                    coral: '#D93838',
                    coralBright: '#EB5757',
                    coralDark: '#A82626',
                    pastelMint: '#ECF9F2',
                    pastelMintBorder: '#BCE8D1',
                    pastelBlue: '#EEF6FF',
                    pastelBlueBorder: '#C5DFFC',
                    pastelYellow: '#FFF8E6',
                    pastelYellowBorder: '#F7DF9C',
                    pastelPeach: '#FFF1EB',
                    pastelPeachBorder: '#FAD1C0',
                },
            },
            boxShadow: {
                'canva-card': '0 6px 0 0 #D9ECE6',
                'canva-header': '0 4px 0 0 #D9ECE6',
                'canva-green': '0 4px 0 0 #1C623D',
                'canva-blue': '0 4px 0 0 #144B94',
                'canva-yellow': '0 4px 0 0 #C9961A',
                'canva-coral': '0 4px 0 0 #A82626',
                'canva-soft': '0 3px 0 0 #D9ECE6',
            },
        },
    },

    plugins: [forms],
};
