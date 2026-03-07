export default function handler(req, res) {
  const quests = [
    "Retrieve the lost sword of the ancient king.",
    "Defeat the dragon in the northern mountains.",
    "Rescue the merchant captured by bandits.",
    "Explore the haunted ruins beyond the forest."
  ];

  const quest = quests[Math.floor(Math.random() * quests.length)];

  res.status(200).json({ quest });
}