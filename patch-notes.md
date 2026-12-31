# Patch notes

## Summary

With this patch, we’ve spent a lot of time refining our existing systems and improving how Mereth feels to play.

We’ve reworked several skills, giving you more ways to gain experience and making progression feel more natural as you play your character.

All creatures have been tiered, with corresponding colors on their target bars. Monster health, damage and difficulty now scale more consistently within those tiers. Animal Taming and Hunting follow the same system, making it easier to understand what’s around you, how dangerous something might be and how you can interact with it.

We’ve also rebalanced dungeons and their rewards. Higher tiers have been balanced with group play in mind, giving players more reason to adventure together while leaving room for those who enjoy taking on a challenge alone.

We’ve addressed longstanding issues like discolored faces and missing heads when changing character models, alongside some fundamental engine improvements that make logging in smoother and prevent the engine from fighting us over your gear and appearance.

We've also reworked reincarnation so the time and effort you put into a character isn't lost after an honorable death. 50% of the eligible skill XP earned in that character's life becomes Soul XP, shared across your account. This includes characters who were already honored and remain in Sovngarde before this patch, with each qualifying life credited once. You don't need to create a new character. Open K → Skills on a living character to see Soul XP under Pooled XP, and at a temple you can use Add XP on a skill in your locked plan. The existing +10% skill XP bonus per honorable death still applies.

Moving forward, we’ll continue focusing on refining the experience and bringing everything together.

As always, I appreciate the opportunity I get every day to work on Mereth, and I’m grateful to everyone who continues to be a part of it.

## Changes

- Renamed Markarth’s Silver-Blood Inn to The Woodham.
- Restored missing furniture in Vlindrel Hall and cleared overlapping furnishings. The enchanting table remains in the house.
- Moved the loom outside Understone Keep, the grindstone to Endon’s House and a chopping block near the mines in Markarth.
- Replaced a smelter in Karthwasten with a charcoal kiln.
- Added two public cages on the outskirts of Whiterun.
- Updated the exterior of Solitude’s blacksmith shop and the stone door in Solitude Jail.
- Added a Thalmor Mercenary armor variant and removed duplicate textures.
- Updated Imperial, Stormcloak and Companions crafting requirements. You can now craft the four pieces of Light Wolf armor.
- Renamed Olsen’s Ale, Olsen’s Ale Reserve and Olsen’s Special to Eastmarch Ale, Eastmarch Reserve and Ironwolf Whiskey respectively. Updated the recipes for Eastmarch Ale, Ironwolf Whiskey and Black-Briar meads.
- Bards can now learn 17 combat songs across all five magic schools. Songs use Musicianship in place of Spellcasting and require a lute, flute or drum drawn in either hand. You can play while moving, and nearby players can hear you.
- Change songs on the beat to keep up to three going at once. Each song costs 1 Magicka plus Energy. Echoes are free. Watch the In Rhythm buff to see your bonus grow.
- Support allies with Hymns, weaken nearby enemies with Dirges or aim Calls in a cone ahead of you. The three recovery Hymns restore 2 points of Health, Magicka or Stamina per beat before bonuses.
- Every instrument can play every combat song. Match the instrument to the tune for a bonus, or specialize further with Musicianship perks and the new Skald Calling.
- Added the Knife Fighter Calling. It grants up to 15 points of dagger penetration from the front and sides, restores stamina on light hits outside sneak and improves poise damage.
- Find the Gap grants daggers 4/7/10/15/20% armor penetration from any angle. Seam adds 10/15/25 points on light and power attacks from behind, even in open combat. Active Stats shows front and rear penetration separately.
- Sword and greatsword thrusts can now deal piercing damage while cuts deal slashing damage. Iron and Falmer swords can score critical hits with Bladesman and Critical Charge.
- Dual-wield power attacks now deal 1.5× physical damage per hit, down from 2×. Dual Savagery raises this to 2.25×. Weapon enchantment damage is unchanged.
- Devastating Blow now adds 50% physical damage to unblocked two-handed hits against staggered targets, down from 100%. Mauler’s Platebreak reduces armor by 10% for 8 seconds, down from 25%.
- Armor now protects differently against slashing, piercing and blunt hits. Mixed sets combine the strengths and weaknesses of each piece. Your character sheet shows protection before penetration and blocking.
- Steel uses 110% of its armor against slashing and piercing and 105% against blunt hits. Steel plate uses 125% against slashing, 120% against piercing and 85% against blunt hits. Full steel reduces shock resistance by 15 points and full steel plate by 25.
- Fur, hide and leather are vulnerable to fire. Full fur adds 20 disease resistance, hide adds 20 poison resistance, leather saves 10% stamina on blocks and iron reduces poise loss from weapons by 8%.
- Large hits and low health increase your chance of a wound, up to 15% per swing. Blocking prevents wounds. A repeat wound can worsen an untreated bleed or bruise.
- New and worsening wounds show a yellow warning to the injured player and a blue message to the attacker.
- Restored Mysticism’s base damage for fire, frost and shock spells, including runes, cloaks and walls. Before skill bonuses and resistances, Sparks deals 8 damage, Fireball 40 and Thunderbolt 60.
- Weapon damage bonuses from enchantments, potions and abilities now stack with diminishing returns. Two +20% bonuses give about +28% together.
- Spell damage bonuses now stack with diminishing returns for players and NPCs. This includes school blessings, matching spell damage potions and sneak attack potions while sneaking.
- Temporary resistance spells, gear and potions now give diminishing returns when they boost the same resistance. Magic resistance and the matching elemental resistance combine up to 90%. Elemental resistance still works on its own.
- Limited new enchantments to main gear, including circlets. Existing enchanted accessories keep their bonuses.
- Fixed poison resistance missing some harmful effects. Resisting poison in a mixed potion now leaves healing and other non-poison effects intact.
- Fixed dual casts registering as single casts when both hands held the same spell, including repeated hits from Flames.
- Fixed Mana Burn so dual casts above your maximum Magicka use Health to cover only the shortfall.
- Fixed Magicka and Stamina bars missing updates when your Health changed at the same time.
- Fixed Magicka costs pausing when you stood still while channeling a spell.
- Fixed lowering a shield costing Stamina twice.
- Fixed sprinting ending while Stamina still showed on the bar.
- Added combat tier icons and gold boss borders to target bars, with Legendary+ at level 100 and Legendary++ at 120.
- Added target badges for pets, summons, undead, constructs and Daedra while keeping player identities private.
- Fixed the soul gem icon on target bars to match the soul you can capture.
- Rebalanced NPC health, damage and movement speed from Novice through Legendary. Lower-level enemies rely more on armor, while high-level bosses keep gaining health through level 120.
- Fixed 32 bosses that could appear at level 1,000 or 1,100 because the game treated their level multiplier as a fixed level.
- Creature hides, shells and scales now count as armor and respond to armor penetration. Try piercing attacks against bears and wolves, or blunt attacks against chaurus and Dwarven machines.
- Creatures keep their weaknesses when wearing armor. Skeletons remain vulnerable to blunt weapons, trolls to fire and Dwarven machines to shock.
- Claws and bites hit harder at higher levels. Power attacks gain more damage than light attacks.
- Blackreach has a minimum combat level of 80. Apocrypha and its Black Book chambers have a minimum of 100. Higher-level enemies keep their own level.
- Retuned wilderness enemies alongside the dungeon difficulty changes.
- Fixed missing facial features on NPCs that inherit their appearance from a template.
- Fixed some loot rolls repeating the same item when a container should roll each item separately.
- Fixed how the server tracks active effects, including Night Eye and Berserker Rage.
- Jumping no longer restores stamina for time spent in the air.
- Fixed duplicate death updates for players and NPCs.
- Improved how the server shares control of nearby NPCs between players.
- Fixed dropped items losing their tracking information.
- Tougher dungeons offer better chances at enchanted gear. Some finds are unique to their region, and a few can’t be crafted.
- Removed unintended spell tomes from some dungeon chests. Rare tomes can still drop as dungeon rewards.
- Dungeon rewards now use the named Mereth versions of nine Fishing rings instead of generic Silver Rings.
- With Master of the Mind, Courage, Rally and Call to Arms can affect eligible undead allies.
- Rare manuscripts offer another way to craft certain items. Existing writs and racial unlocks still work as before.
- Fixed the vampire eye veil so Transform hides or reveals your eyes for you and nearby players.
- Fixed Vampire Lord flight and landing. Hovering keeps you above water, landing frees both hands for claw attacks and taking flight restores your spells.
- Male Vampire Lords now keep their robes when transformed, even with a ring equipped.
- In Vampire Lord form, Q shows your favorites alongside unlocked Lord spells and keeps your hotkeys.
- Vampiric Grip now restricts the movement of players held by the spell.
- Fixed Mist Form leaving you invisible after its protection ended.
- Fixed movement bonuses overriding the slow from Supernatural Reflexes.
- Being carried or having another living player within 10 metres blocks Release to Temple without pausing the three-minute bleed-out timer. The HUD shows the reason and counts down the 10 seconds you must stay clear.
- Added gangways at all 24 ferry stops so you can walk between the dock and deck without pressing E.
- Replaced the Talos shrine in Windhelm’s Palace of the Kings with a shrine to Julianos and rearranged the seating in the Temple of Talos.
- Adjusted snowdrifts near Windhelm Bridge and moved a fishing companion marker near Kynesgrove.
- You can now saw firewood at Kynesgrove's lumber mill. Load a log, pull the lever and collect your firewood at the far end of the mill.
- Adjusted ferry routes near Castle Volkihar and Windhelm to avoid rocks, ice and invisible barriers. Passengers keep their places on Raven Rock crossings and no longer appear to walk in place while standing on deck.
- Ferries announce their destination and departure time when you board. When service pauses, boats on continuous routes finish their trips and park at their home docks. They stay there even after a holiday restart.
- Improved dismounting and remounting. Your pet horse’s map marker now updates when you dismount, even after a short ride.
- Improved how horses and other NPCs return to their saved positions when you enter an area.
- Ground sitting, cowering and menu animations now use third person. Your previous view returns when the animation ends.
- Fixed Nords receiving their Skyrim homeland XP bonus in Raven Rock.
- Nearby players now share insect and fish catches and respawns. Catching butterflies with E awards wings and Herbalism XP.
- Improved performance around swarms and schools of fish. Insects and fish move more smoothly, and butterflies and luna moths flap their wings again.
- Improved hawk hunting so everyone sees the same flight path and each hawk awards loot once.
- Added visible casts, bites and catches when nearby players fish.
- Fixed dirt effects falling out of sync for nearby players when you wash or change appearance.
- Updated custom compass markers to match the size of standard icons and stay centered as you turn. Choose colored or grey outlines under F9 → UI → Compass outlines.
- Fixed terrain and collision issues in the expanded areas of Morthal.
- Linked trapdoors around Morthal so you can travel between them in both directions.
- Added looms at Whaler's Wares and the Temple of Zenithar in Dawnstar, a grain mill by the docks, and an oven and cooking station at Windpeak Inn.
- Fixed collision issues around Dawnstar's smithy and fishery.
- Added a two-way rowboat crossing at Solitude's docks and updated the fishing spot nearby.
- Use mirrors in inn rooms and the Scholar's Lodge to change your hair, beard, hair color, eye color, scars, war paint, and weight. Your race, face shape, and skin tone stay the same.
- Fixed the mirror in Cliffside Manor so it hangs on the wall and lets you edit your appearance in place.
- Added two inscribed tablets outside the Thalmor Embassy and adjusted the training area.
- Added one-time Soul XP credit for eligible characters already honored in Sovngarde.
- Added tier badges to the top left of skill cards to show your current rank or the cap you chose in the planner.
- Improved Skills menu tooltips to show XP progress, pooled XP sources and memory bonuses.
- Shortened the delay when entering or leaving caves. Fixed repeated chat input resets that could leave chat unresponsive after travel.
- Slashing, Bludgeoning and Piercing now show the percentage of your armor that applies to each hit. Hover over a stat to see your effective armor and how much damage it prevents. With zero armor, you still get zero protection.
- Added tooltips for Health, Magicka, Stamina, carry weight, weapon damage, armor and other resistances.
- Moved the smaller tier badge beside the health bar and lined up soul gems and creature icons underneath. Legendary starts at 81, Legendary+ at 100 and Legendary++ at 120. A gold frame marks a boss.
- Added Hjaalmarch banners to seven towers in the Morthal expansion.
