/**
 * Items for the signed-in nav, with the active one derived from the URL path.
 * Library comes first: it is the home of every playlist, and the sequencer is
 * the next step once you have something to reorder.
 */
export function navItemsFor(pathname) {
  return [
    // Playlists and the player belong to the library section.
    { to: '/library', label: 'Library', icon: 'library_music', active: /^\/(library|playlists|player)(\/|$)/.test(pathname) },
    { to: '/sequencer', label: 'Sequencer', icon: 'shuffle', active: pathname.startsWith('/sequencer') },
  ];
}
