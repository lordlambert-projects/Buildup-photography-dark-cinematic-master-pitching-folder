export const articles = [
  {
    slug: 'photography-or-cinematography', title: 'Photography or cinematography?', image: 'veil',
    category: 'Coverage', description: 'How to decide what kind of record you want of the day.',
    sections: [
      ['What a photograph holds', 'A still lets you spend time with a detail that passed quickly: a parent’s expression, the shape of a dress in the wind, the view from behind the ceremony. If you know you want an album or prints, make room for still photography first.'],
      ['What a film carries', 'A film can preserve movement, speech and the relationship between one moment and the next. Ask whether ceremony audio and speeches can be recorded, and whether you prefer a short edit, a longer documentary record or both.'],
      ['When to choose both', 'Look at the same section of a sample gallery and film. If they each tell you something different that you value, combined coverage may suit you. Share the schedule with everyone working on the day so they can plan the same key moments together.'],
    ],
  },
  {
    slug: 'engagement-session-guide', title: 'Before your engagement session', image: 'forest',
    category: 'Field Notes', description: 'Simple ways to prepare for photographs that feel like you.',
    sections: [
      ['Choose a place you know', 'A street you walk often or a beach you visit together can offer stronger prompts than an unfamiliar backdrop. Think about shade, walking distances, crowds and somewhere to shelter if the weather changes.'],
      ['Dress for movement', 'Choose clothes that let you sit, walk and turn comfortably. Check footwear against the terrain, and bring a second layer if the session continues after sunset.'],
      ['Allow an unhurried start', 'Build in time to arrive and get used to the camera. Tell the photographer if you have a favourite gesture or an angle you feel comfortable with. A short walk is often enough to find a natural rhythm.'],
    ],
  },
  {
    slug: 'planning-a-cinematic-wedding-film', title: 'Planning a cinematic wedding film', image: 'cornfield',
    category: 'Filmmaking', description: 'The practical choices that shape the pace and feeling of an edit.',
    sections: [
      ['Tell the crew what matters', 'Point out the people, rituals and places that give the day meaning. These details can help a filmmaker decide what to listen for and how to prepare for unscripted moments.'],
      ['Plan for sound early', 'Speak with the officiant and venue about where microphones are permitted. A quiet room for spoken audio and a dependable feed for speeches can make the edit easier to follow.'],
      ['Share references with a reason', 'When you send a film as a reference, say what you noticed: the quiet beginning, the amount of dialogue or the unhurried camera movement. That gives the filmmaker a concrete starting point.'],
    ],
  },
  {
    slug: 'a-wedding-day-timeline', title: 'A wedding timeline with breathing room', image: 'portraits',
    category: 'Planning', description: 'Leave time for family, changes in light and the moments in between.',
    sections: [
      ['Work from fixed commitments', 'Start with venue access, the ceremony and meal service. Add actual travel time between those points and decide who has the authority to shift the schedule on the day.'],
      ['Group portraits deliberately', 'Make a short list of the people and combinations you want. Ask two people who know both families to gather each group while the previous group is being photographed.'],
      ['Protect a short quiet window', 'Save a little time for the two of you. Ask the photographer which part of the day has suitable light and how quickly you can step away and return.'],
    ],
  },
  {
    slug: 'choosing-a-visual-style', title: 'Finding a visual style for your event', image: 'coast',
    category: 'Field Notes', description: 'A way to turn a folder of references into a clear creative direction.',
    sections: [
      ['Compare complete stories', 'Look at galleries or films from start to finish. Notice how each handles daylight, a dark room and transitions between intimate moments and crowded scenes.'],
      ['Name the qualities you respond to', 'Describe what draws you to an image. You might value rich shadows, a candid gesture or the breathing room around the subject. Specific descriptions help the crew interpret your references.'],
      ['Bring the real setting into the plan', 'Share the venue and time of year early. Lighting, weather and access help determine which references will translate into your own event.'],
    ],
  },
].map((article) => ({ ...article, enabled: true }));
