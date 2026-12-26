function icon(name){
 const d={
 pause:'<path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor" stroke="none"/>',
 gesture:'<path d="M10 13V5a1.8 1.8 0 0 1 3.6 0v7l3-1 2.4 2v3c0 3-2 5-5 5h-2c-2 0-5-3-7-6-.9-1.6 1-3 2-1.8l1.2 1.4z"/><path d="M3 4h4M5 2l-2 2 2 2M17 4h4m-2 -2 2 2-2 2"/>',
 mouse:'<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M6 10h12m-6-8v7"/><path d="M8 5a4 4 0 0 1 3-2v6H8z" fill="currentColor" stroke="none"/>',
 eye:'<path d="M2 12Q12 1 22 12 12 23 2 12Z"/><circle cx="12" cy="12" r="3.5"/>',
 play:'<path d="M5 2L22 12 5 22Z" fill="currentColor" stroke="none"/>',
 watch:'<path d="M9 2h6m-3 0v3m6 2 2-2m-8 4v5l-3 2"/><circle cx="12" cy="14" r="8"/>',
 duo:'<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.6"/><path d="M2 19v-2a6 5 0 0 1 12 0v2Zm13-5a5 5 0 0 1 7 4v1h-5"/>',
 car:'<path d="M3 19V11L6 5H18L21 11V19H18V17H6V19ZM5 11H19M6 14H8M16 14H18"/>',
 trophy:'<path d="M7 3h10v5c0 11-10 11-10 0Zm0 2H2c0 5 2 7 6 7m9-7h5c0 5-2 7-6 7m-4 4v4m-5 1h10"/>',
 sound:'<path d="M3 9H6L12 4V20L6 15H3ZM16 9Q19 12 16 15M19 5Q25 12 19 19"/>',
 mute:'<path d="M2 9H5L11 4V20L5 15H2ZM15 9L21 15M21 9L15 15"/>',
 back:'<path d="M4 12H21M4 12L12 4M4 12L12 20"/>',
 left:'<path d="M15 5L8 12L15 19"/>',right:'<path d="M9 5L16 12L9 19"/>',
 home:'<path d="M2 11L12 3L22 11M5 10V21H10V15H14V21H19V10"/>',
 check:'<path d="M3 13L9 19L21 5"/>',
 retry:'<path d="M4 10A8.3 8.3 0 1 1 5 17M3 4V11H10"/>',
 ad:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 9L15 12L10 15Z" fill="currentColor"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7C8 1 16 1 16 7V10M12 14V16"/>',
 nut:'<path d="M1 12L6.5 2.5H17.5L23 12L17.5 21.5H6.5Z" fill="#ffdb36" stroke="#fb9623"/><circle cx="12" cy="12" r="4" fill="#8d431a" stroke="#fff276" stroke-width="1.5"/>',
 ball:'<path d="M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M5 19L7 17M17 7L19 5"/><circle cx="12" cy="12" r="7"/><path d="M9 11L11 9"/>',
 chain:'<path d="M13 6L15 4C20-1 25 6 20 10L16 14C14 16 12 16 10 14M11 18L9 20C4 25-1 18 4 14L8 10C10 8 12 8 14 10"/>',
 bolt:'<path d="M14 2L4 13H11L9 22L20 9H13Z" fill="currentColor"/>',
 shield:'<path d="M12 2L21 5Q21 17 12 22Q3 17 3 5ZM12 8V14M9 11H15"/>',
 boost:'<path d="M4 5L10 12L4 19M13 5L19 12L13 19" stroke-width="4"/>',
 twin:'<circle cx="7" cy="16" r="5"/><circle cx="17" cy="8" r="5"/><path d="M4 10L4 5L10 5M14 19H20V14"/>',
 burst:'<path d="M2 12L8 10L5 4L11 7L15 2L16 8L22 6L19 12L22 17L16 16L15 22L10 17L3 20L6 15Z"/>',
 heart:'<path d="M12 21L3 13C-2 7 5 0 12 7C19 0 26 7 21 13Z"/><path d="M12 10V16M9 13H15"/>'
 };
 return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3">'+(d[name]||'')+'</svg>';
}
