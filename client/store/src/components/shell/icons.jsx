import React from 'react';

// small inline icons, so nothing depends on an icon font
const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false };

export const IconBag = (p) => (<svg {...base} {...p}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const IconMenu = (p) => (<svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IconClose = (p) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>);
export const IconPlus = (p) => (<svg {...base} width="16" height="16" {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const IconMinus = (p) => (<svg {...base} width="16" height="16" {...p}><path d="M5 12h14" /></svg>);
export const IconTrash = (p) => (<svg {...base} width="18" height="18" {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>);
export const IconArrow = (p) => (<svg {...base} width="18" height="18" {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconPin = (p) => (<svg {...base} width="20" height="20" {...p}><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></svg>);
export const IconMail = (p) => (<svg {...base} width="20" height="20" {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>);
