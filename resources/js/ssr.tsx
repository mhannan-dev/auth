import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import { renderToString } from 'react-dom/server';
import type { ComponentType } from 'react';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

type PageModule = { default: ComponentType<unknown> };
const pages = import.meta.glob<PageModule>('./pages/**/*.tsx');

createServer((page) =>
    createInertiaApp({
        page,
        render: renderToString,
        title: (title) => (title ? `${title} - ${appName}` : appName),
        resolve: (name) => {
            const page = pages[`./pages/${name}.tsx`];
            if (!page) throw new Error(`Page not found: ${name}`);
            return page().then((module) => module.default);
        },
        setup: ({ App, props }) => <App {...props} />,
    }),
);
