(() => {
  // AC 64649 (January 2026), paragraph 3 gives the names. Paragraphs 17–40
  // describe them. The study summaries and practice situations are original.
  const bookletUrl = 'https://www.army.mod.uk/media/nbbnvnqs/values-standards-ibooklet-2026.pdf';
  const listSource = { label: 'Army booklet, paragraph 3 (PDF)', url: `${bookletUrl}#page=3` };
  const values = [
    {
      name: 'Courage',
      pdfPage: 7,
      passage: 'paragraphs 17–20',
      meaning: 'Face fear or disapproval to do what the situation calls for.',
      examples: [
        {
          id: 'challenge-the-group',
          prompt: 'Your friends plan to humiliate a newcomer as a joke. You know they will mock you for objecting, but you speak up.',
          detail: 'Speaking up carries a personal cost here. Facing the group’s disapproval shows moral courage.'
        },
        {
          id: 'face-a-fear',
          prompt: 'Heights frighten you. On a supervised climbing activity, you tell the instructor and take the next safe step with their support.',
          detail: 'You acknowledge the fear and manage it as you climb. That is physical courage.'
        }
      ]
    },
    {
      name: 'Discipline',
      pdfPage: 8,
      passage: 'paragraphs 21–22',
      meaning: 'Manage your own behaviour and keep up good habits without being reminded.',
      examples: [
        {
          id: 'pack-the-night-before',
          prompt: 'Each evening you check tomorrow’s kit list and pack your bag. By morning you are ready without anyone chasing you.',
          detail: 'The routine is yours to maintain. Preparing consistently shows self-discipline.'
        },
        {
          id: 'stick-to-the-routine',
          prompt: 'During a quiet study period with no instructor present, you put your phone away and finish the work you scheduled.',
          detail: 'You manage the distraction yourself and follow through on the task.'
        }
      ]
    },
    {
      name: 'Respect for Others',
      pdfPage: 9,
      passage: 'paragraphs 23–25',
      meaning: 'Treat people fairly and recognise each person’s dignity.',
      examples: [
        {
          id: 'learn-a-name',
          prompt: 'A new teammate tells you how to pronounce their name. You listen, practise it and address them the way they asked.',
          detail: 'Taking their preference seriously shows that you value them as an individual.'
        },
        {
          id: 'hear-everyone',
          prompt: 'In a group discussion, you give the newest member the same chance to finish their point as the most experienced member.',
          detail: 'You give both people a fair hearing regardless of their experience.'
        }
      ]
    },
    {
      name: 'Integrity',
      pdfPage: 10,
      passage: 'paragraphs 26–27',
      meaning: 'Be truthful and take responsibility for your actions.',
      examples: [
        {
          id: 'own-a-mistake',
          prompt: 'You chip a borrowed mug while washing up. Nobody saw it happen. You tell the owner exactly what happened.',
          detail: 'Your honest account lets the owner trust you even when a mistake would be easy to hide.'
        },
        {
          id: 'correct-the-record',
          prompt: 'Your results sheet credits you with a correct answer you actually missed. You ask for the score to be corrected.',
          detail: 'You give up unearned credit so that the record tells the truth.'
        }
      ]
    },
    {
      name: 'Loyalty',
      pdfPage: 11,
      passage: 'paragraphs 28–29',
      meaning: 'Stand by your teammates and represent their interests faithfully.',
      examples: [
        {
          id: 'represent-your-team',
          prompt: 'Your team asks you to raise a concern about a timetable. At the meeting, you present their concern as agreed and bring the answer back.',
          detail: 'Your team trusted you to speak on its behalf. You followed through and kept the team informed.'
        },
        {
          id: 'stand-by-a-teammate',
          prompt: 'A teammate struggles after a disappointing result. You keep in touch, go through their feedback with them and check how their next attempt goes.',
          detail: 'Your support lasts beyond the setback. Your teammate learns they can depend on you.'
        }
      ]
    },
    {
      name: 'Selfless Commitment',
      pdfPage: 12,
      passage: 'paragraphs 30–31',
      meaning: 'Put the team’s needs ahead of a personal preference or benefit.',
      examples: [
        {
          id: 'change-your-plans',
          prompt: 'An illness leaves a team event short of a volunteer. You give up your planned cinema trip to fill the gap.',
          detail: 'Missing a trip you wanted to take is a real personal cost. You accept it for the team.'
        },
        {
          id: 'give-up-your-place',
          prompt: 'You have the last place on a workshop you would enjoy. A teammate needs that place to carry out a job for the group, so you offer it to them.',
          detail: 'You give up an opportunity you wanted because the group needs a different person to attend.'
        }
      ]
    }
  ];

  const standards = [
    {
      name: 'Lawful',
      pdfPage: 14,
      passage: 'paragraphs 34–36',
      meaning: 'Follow the law that applies wherever you are, on and off duty.',
      examples: [
        {
          id: 'red-light',
          prompt: 'Driving home off duty, you stop at a red traffic light even though the road is empty.',
          detail: 'Traffic law still governs your driving when you are off duty.'
        },
        {
          id: 'local-law',
          prompt: 'During a visit abroad, you learn that local law prohibits removing objects from a historic site. You leave a small find where it is.',
          detail: 'You put the legal rule for that location into practice.'
        }
      ]
    },
    {
      name: 'Appropriate',
      pdfPage: 15,
      passage: 'paragraphs 37–39',
      meaning: 'Consider how your social behaviour affects other people’s dignity and trust in the team.',
      examples: [
        {
          id: 'stop-the-nickname',
          prompt: 'Someone says a nickname makes them uncomfortable. At the next team social, you call them by their chosen name.',
          detail: 'You change a social habit in response to its effect on a colleague.'
        },
        {
          id: 'group-chat',
          prompt: 'At a team dinner, a friend suggests posting an embarrassing photo of a colleague in the group chat. You keep the photo private.',
          detail: 'You consider the embarrassment the post would cause. This standard covers social behaviour online too.'
        }
      ]
    },
    {
      name: 'Professional',
      pdfPage: 16,
      passage: 'paragraph 40',
      meaning: 'Meet the Army’s expectations for how you handle responsibilities, information and resources.',
      examples: [
        {
          id: 'account-for-funds',
          prompt: 'You look after a fund for a unit event. You follow the unit’s accounting procedure and file the receipts so someone else can check the spending.',
          detail: 'Following the agreed process makes your handling of the fund accountable.'
        },
        {
          id: 'use-the-agreed-process',
          prompt: 'You need to send an official document. You check the information-handling policy and use the approved work channel.',
          detail: 'Using the prescribed process puts the Army’s expectations for handling official information into practice.'
        }
      ]
    }
  ];

  function scenarioCards(concepts) {
    return concepts.flatMap(({ name, meaning, examples, passage, pdfPage }) => {
      const source = { label: `Army booklet on ${name}, ${passage}`, url: `${bookletUrl}#page=${pdfPage}` };
      return examples.map(example => ({ ...example, answer: name, front: name, back: meaning, source }));
    });
  }

  window.musterDeck = {
    id: 'values',
    title: 'Values and Standards',
    description: 'Values guide your choices. Standards describe the conduct expected of you. See how each applies to everyday decisions.',
    source: {
      label: 'British Army values and standards, January 2026',
      url: bookletUrl
    },
    sets: [
      { id: 'values', label: 'Army values', mnemonic: 'CDRILS', listSource, cards: scenarioCards(values) },
      { id: 'standards', label: 'Standards of conduct', mnemonic: 'LAP', listSource, cards: scenarioCards(standards) }
    ]
  };
})();
