// Each track runs from junior to senior, following the British Army rank guide.
// https://www.army.mod.uk/learn-and-explore/ranks/
// Insignia follow Army Dress Regulations, Part 9, section 2 (09.05).
// https://assets.publishing.service.gov.uk/media/5a8236df40f0b62305b93169/2017-03109.pdf
window.ARMY_RANKS = [
  {
    id: "private",
    name: "Private",
    group: "Soldier",
    badge: "No rank badge.",
    cue: "The soldier ranks start here. Some units use a title such as Gunner, Sapper or Rifleman."
  },
  {
    id: "lance-corporal",
    name: "Lance Corporal",
    group: "Soldier",
    badge: "One downward-pointing stripe, called a chevron.",
    cue: "One stripe is the first step above Private. Add a second to reach Corporal."
  },
  {
    id: "corporal",
    name: "Corporal",
    group: "Soldier",
    badge: "Two downward-pointing chevrons.",
    cue: "Count the stripes in order. One for Lance Corporal, two for Corporal, three for Sergeant."
  },
  {
    id: "sergeant",
    name: "Sergeant",
    group: "Soldier",
    badge: "Three downward-pointing chevrons.",
    cue: "The third stripe takes you from Corporal to Sergeant."
  },
  {
    id: "staff-sergeant",
    name: "Staff Sergeant",
    group: "Soldier",
    badge: "A crown above three chevrons.",
    cue: "Add a crown to Sergeant’s three stripes. In the infantry, this rank is called Colour Sergeant."
  },
  {
    id: "warrant-officer-class-two",
    name: "Warrant Officer Class Two",
    group: "Soldier",
    badge: "A crown, with a wreath for some appointments.",
    cue: "The warrant officer classes count down. WO2 comes first, followed by WO1."
  },
  {
    id: "warrant-officer-class-one",
    name: "Warrant Officer Class One",
    group: "Soldier",
    badge: "The Royal Arms, with a lion and unicorn flanking a shield.",
    cue: "Look for the shield between the two animals. WO1 is the most senior soldier rank."
  },
  {
    id: "officer-cadet",
    name: "Officer Cadet",
    group: "Officer",
    badge: "A horizontal band across the rank slide.",
    cue: "Think of a starting line. Officer Cadets are still training for their commission."
  },
  {
    id: "second-lieutenant",
    name: "Second Lieutenant",
    group: "Officer",
    badge: "One star, commonly called a pip.",
    cue: "“Second” can trip you up. This is the first commissioned rank, with just one pip."
  },
  {
    id: "lieutenant",
    name: "Lieutenant",
    group: "Officer",
    badge: "Two pips in a line.",
    cue: "Drop “Second” from the rank name and add a second pip."
  },
  {
    id: "captain",
    name: "Captain",
    group: "Officer",
    badge: "Three pips in a line.",
    cue: "Captain finishes the run of one, two, then three pips before Major’s crown."
  },
  {
    id: "major",
    name: "Major",
    group: "Officer",
    badge: "A single crown.",
    cue: "On the officer track, Captain’s three pips give way to Major’s crown."
  },
  {
    id: "lieutenant-colonel",
    name: "Lieutenant Colonel",
    group: "Officer",
    badge: "A crown with one pip below it.",
    cue: "Start with Major’s crown and add one pip. A second pip takes you to Colonel."
  },
  {
    id: "colonel",
    name: "Colonel",
    group: "Officer",
    badge: "A crown with two pips below it.",
    cue: "Colonel sits between Lieutenant Colonel’s one pip and Brigadier’s three."
  },
  {
    id: "brigadier",
    name: "Brigadier",
    group: "Officer",
    badge: "A crown above three pips arranged in a triangle.",
    cue: "Look for the triangle. Captain’s three pips form a straight line."
  },
  {
    id: "major-general",
    name: "Major General",
    group: "Officer",
    badge: "One pip above a crossed sword and baton.",
    cue: "Major General comes before Lieutenant General. A pip marks the first of the general ranks."
  },
  {
    id: "lieutenant-general",
    name: "Lieutenant General",
    group: "Officer",
    badge: "A crown above a crossed sword and baton.",
    cue: "Keep the sword and baton from Major General, then replace the pip with a crown."
  },
  {
    id: "general",
    name: "General",
    group: "Officer",
    badge: "A crown and a pip above a crossed sword and baton.",
    cue: "Major General has the pip, Lieutenant General has the crown, and General has both."
  },
  {
    id: "field-marshal",
    name: "Field Marshal",
    group: "Officer",
    badge: "Two crossed batons inside a wreath, topped by a crown.",
    cue: "Look for the pair of batons. Field Marshal is the Army’s highest rank and is now honorary."
  }
];
