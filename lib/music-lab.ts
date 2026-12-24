// One cutoff in Bangkok, regardless of the visitor’s timezone. Never repeats annually.
// This is an HTML route handler with its own document, not an RSC navigation.
export const firstSongUrl = '/en/first-song/';
export const changeover = Date.parse('2027-01-01T00:00:00+07:00');

// The proxy may supply an internal origin. Preserve the event and campaign query
// while letting the browser resolve the destination against the public site.
export function redirectToFirstSong(url: URL) {
  return new Response(null, { status: 307, headers: { Location: firstSongUrl + url.search } });
}

export function isCountdown(now: number) {
  return now < changeover;
}

// The rehearsal always offers the same three blind tests. The event changes
// the handoff, never the rights or the availability of a venue playlist.
export const occasions = [
  {
    key: 'toast', name: 'After a toast',
    prompt: 'The host lowers the microphone. What should the room hear next?',
    listen: 'Say the last line of the toast. Does the melody cover the reply from the tables?',
    signal: 'Watch for the host to lower the microphone. If the toast runs over, hold the music.',
    wait: 'Leave space for the room to answer the toast. Start when the host gives the agreed nod.',
    test: 'Can the person at the controls see the host over a room full of raised glasses?',
  },
  {
    key: 'wedding', name: 'Wedding',
    prompt: 'The couple are about to walk in. Which opening gets everyone on their feet?',
    listen: 'Call the couple’s names out loud. Can you hear both names before the first beat?',
    signal: 'Watch the doors. Start as the couple take their first step into the room.',
    wait: 'Let the applause settle after the announcement. Take your cue from the couple at the door.',
    test: 'Walk the entrance with the coordinator. Check the sightline from the music desk to the doors.',
  },
  {
    key: 'gala', name: 'Gala dinner',
    prompt: 'The winner’s name is announced. What plays on the walk to the stage?',
    listen: 'Read the winner’s full name. Give the last syllable room before the music starts.',
    signal: 'Start on the presenter’s nod after the full name. Fade as the winner reaches the microphone.',
    wait: 'Hold for applause. Start on the stage manager’s signal and fade before the acceptance speech.',
    test: 'Time the walk from the furthest table. Check the fade with the stage manager.',
  },
  {
    key: 'chinese-new-year', name: 'Chinese New Year',
    prompt: 'The last New Year greeting draws a cheer. What brings the banquet back to dinner?',
    listen: 'Say the greeting in each language your host will use. Is there time for the room to answer?',
    signal: 'Wait for the final greeting in every language. Start on the banquet host’s nod.',
    wait: 'Leave the guests time to return the greeting. Bring the music in as the host takes a seat.',
    test: 'Agree which speaker finishes the greetings. Check the cue with the banquet captain.',
  },
  {
    key: 'valentines-day', name: 'Valentine’s Day',
    prompt: 'The live set ends halfway through dinner. What follows the last note?',
    listen: 'Listen for the first high note. Can a couple at the nearest table still hear each other?',
    signal: 'Check that the band has finished. Start at dinner level when the bandleader gives the nod.',
    wait: 'Let the last note and the applause die away. Bring the first track in under conversation.',
    test: 'Sit at the table closest to the speaker. Say a full sentence at normal dinner volume.',
  },
  {
    key: 'songkran', name: 'Songkran',
    prompt: 'The welcome ends and the terrace opens. What draws guests outside?',
    listen: 'Read the welcome, then walk through the doors. Where do you first hear the terrace music?',
    signal: 'Watch for the terrace lead to open the doors. Start in the outdoor zone on that signal.',
    wait: 'Let the host finish the invitation. Start on the terrace as the first guests step outside.',
    test: 'Walk from the lobby to the terrace. Check where the two sound systems overlap.',
  },
] as const;

export type Occasion = (typeof occasions)[number];

export function selectOccasion(now: number, key: string | null) {
  // Only values from this list may enter the markup. Ignore arbitrary query text.
  return occasions.find(o => o.key === key) ?? (isCountdown(now) ? null : occasions[0]);
}
