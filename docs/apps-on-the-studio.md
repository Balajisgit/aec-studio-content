---
title: Apps on the Studio: task harnesses as declared apps, starting with Forms as an offline web app (for the platform)
audience: platform
order: 6
about: A discussion record (a claude.ai chat, 4 and 5 Dec 2026). A task harness is an app built on the Studio; apps are declared, not coded; the first step is Forms as an installable web app with the firm's icon that works offline for a few hours. WhatsApp comes later.
---
# Apps on the Studio

A record of a discussion with the owner (a claude.ai chat, 4 Dec 2026). **It began as discussion only. Since then the first declared app has been built (R239, 5 Dec 2026: the Apps page, and Find floor plans in `apps/`); the phone side below is still not built and not a request.** It says what was decided, what the first step is, and what was left for later.

## The idea in one page

Three layers:

| Layer | What it is | Who builds it |
|---|---|---|
| **The factory** | Builds and changes the Studio: sessions, requests, the briefing, the GitHub flow | BuilderPluss |
| **The Studio (meta harness)** | Can make and keep any project's model: the kernel, Innowa, the tools, the Library, files | The factory |
| **A task harness** | The setup for one kind of job on a project: drawing to model, test fit, site photos, approvals, as built | A firm, on the Studio |

The owner's question: "what if a task harness is an app built on the studio/meta?" The answer worked out together: yes, and the Studio is already halfway there.

- The Studio is the operating system.
- The model is the one shared file; the kernel is its guard.
- The Library is the shared shelf.
- Innowa is in every app.
- The apps are the jobs.

## What a task harness holds

It sets the boundaries and the scoring, and leaves the route to Innowa (the owner, session 58: playbooks "are seems to limiting the capabalities").

| Part | Meaning |
|---|---|
| Inputs | What the job needs before it starts (a drawing and its scale, a brief, a plot) |
| Blocks | What a person sees: forms, panels, the canvas, the chat, cards |
| Tools | Which of the Studio's tools the job may use |
| Know-how | The skills and scripts it leans on |
| Library slice | The template and Objects it draws from |
| Gates | Where the owner or the firm decides |
| Checks | How "done" is judged, in plain code with no tokens |
| Test cases | Past jobs replayed and scored, so a change can be measured |
| Output | What it hands back: a candidate model, a report, sheets, records |
| People | Who may open it, on which project |

Drawing to model is nearly one already: the plan file, `library_find`, trace-plan and one pick; the tracing skill; counts and sizes checked against the drawing; replayed drawings as test cases.

## What "app" adds

A harness as a bundle is something Innowa uses. A harness as an app is something a **person** opens:

- its own screen and front door;
- its own user (a site engineer, a client, a PM), not only the owner in the chat;
- its own permissions: what it may read and change;
- switched on per firm, and versioned.

The Studio already has small apps: Forms (R209, R213), add-ons (R182, Site photos first), the canvas host slot, and the Studio connector as the door for anything outside.

## Decisions (the owner's words)

| Question | Decision |
|---|---|
| Declared apps (made of the Studio's own blocks, listed in a file in content) or coded apps (own screens, through the connector)? | "declared app. agree." |
| One Studio icon, or the firm's? | "firm icon": one icon with the firm's own name and logo, its apps inside, BuilderPluss not shown ("Rit") |
| Offline? | "offline", for "Few hrs" |
| Read or write without signal? | "Both" |
| Who is the first user? | "someone who never opens a lap or any app even on the phone" |
| Who is that person? | "All": site supervisors, contractors, clients and home owners |
| How do they answer? | Photo, voice note and big yes/no buttons, in their own language ("As u said") |
| May they give an OK that counts? | "Yes"; what they send lands as a record the firm confirms, never a direct change to the model |
| How do we know it is them? | "As forms works by now": a link tied to the person and one project |
| Offline for the installed icon only, signal needed for a tapped link? | "Yes" |
| Where to start? | "Let's first stick to form as webapp with offline capabilities. Whatsapp see later" |

## Three rules that keep apps sound

1. **One model.** An app changes a project only through the kernel's logged steps. It may keep records beside the model, as Form data does.
2. **Boundaries and scoring, not a fixed route.** The app sets inputs, gates, checks and test cases; Innowa still chooses the route.
3. **Every app carries its test cases.** Replayed jobs scored by plain code (R226) show whether a change made it better or worse.

## Two grades of app

| | Declared app | Coded app |
|---|---|---|
| Made of | The Studio's own blocks, listed in one file in content | Its own screens, talking to the Studio through the connector |
| Who can make it | A firm's owner and admins with Innowa, saved or proposed as forms are | A developer |
| Safety | High: no new code runs | Needs sign-in, permissions and review |
| Limit | Only what the blocks can do | Anything |

Declared apps first. Because a declared app is a list of blocks, one shell shows every app: a firm that makes a new app has it on the phone the same day, with no Android build and no store review.

## On a phone: three ways

| Way | What it is | Work | Play Store |
|---|---|---|---|
| **Installable web app** | The hosted Studio offers "Add to home screen" and opens full screen | Small | No |
| **Wrapped app** | The same web app inside a thin Android shell | Medium | Yes |
| **Native app** | Screens written again for Android | Large, kept twice | Yes |

The installable web app is the first move. A wrap reuses all of it, and is worth doing only when firms ask for the Play Store by name, offline needs outgrow a web app, or one icon per app is wanted.

- **Good on a phone:** site photos, forms, an OK at a gate, status for a PM, a snag list, looking at a plan or a render, a photo of a drawing.
- **Desk work:** drawing walls, the canvas, the Library maker.

What exists and what is new (checked in the app on 5 Dec 2026):

| | Today | New work |
|---|---|---|
| Writing without signal | A shared Form already keeps a new record or an upload on the device and sends it when the signal is back ("waiting on this device") | Photos shrunk and sent one at a time; two phones on one record |
| Reading without signal | No: the page itself does not open without signal | Keeping the Form, the plan and earlier records on the phone |
| An icon on the home screen | No install file | "Add to home screen" with the firm's name and logo |

## The first step: Forms as an offline web app

Forms already exist, already work by link, and already have a phone layout. The declared app idea grows out of this without redoing it.

**What it is**

1. **Installable.** The hosted Studio offers "Add to home screen" with the firm's own name and logo. It opens to that firm's Forms for the person's projects.
2. **Reads without signal.** Once opened with signal, the Forms, the plan and the earlier records the person may see are kept on the phone, good for a few hours.
3. **Writes without signal.** Already there for a shared Form: a new record or an upload waits on the device, is shown as waiting, and goes by itself when signal returns. To add: the same from the installed icon, and for changes to a record as well as new ones.
4. **The firm confirms.** What arrives is a record; nothing changes the model directly.

**The hard parts**

| Problem | A simple rule to start from |
|---|---|
| Two phones change the same record while offline | Keep both; the firm chooses. Never overwrite silently |
| Photos are heavy | Shrink on the phone; send one at a time, so a weak signal does not fail the batch |
| The Form changed while a phone was offline | Accept the record, marked with the Form version it was made on |
| Sign-in without signal | The phone remembers the person for the offline window (a few hours), then asks again |
| What is kept on the phone | Only what that person may see on that project; cleared when their access ends |
| A link opened inside WhatsApp or another app's browser | Works with signal only: no offline, no icon, no alerts. Offline is for the installed icon |

**It only works with the hosted Studio** (studio.builderpluss.com), not a PC-only install. The roles work (R56) must be sound first, since this hands part of a project to someone outside the firm.

## Later: WhatsApp as the door for people who open nothing

Kept for later at the owner's word. What was found on 4 Dec 2026, to be checked again when it is taken up:

- **A link in WhatsApp** opens in the phone's browser or, on some phones, inside WhatsApp's own browser (still rolling out, and a setting the person chooses). The page must work in both. Taking a photo from an in-app browser on Android is a known weak spot in other apps and was not tested here.
- **The chat itself as the app** suits this person better than a link. Three steps, least effort first:
  1. plain chat: the firm's number asks, the person replies with a photo, a voice note or a button;
  2. WhatsApp Flows: a short form that opens inside the chat;
  3. a link to a shared Form, only for what needs a real page (a plan, 3D, options side by side).
- **What it gives:** the reply comes from a known phone number; WhatsApp holds a photo and sends it when signal returns.
- **What it needs:** a WhatsApp business number with Meta's verification; Meta's approval of first-message wording; a charge per message that depends on country and category (India's rates were revised on 1 Oct 2026).
- **Left open:** each firm's own number, or one BuilderPluss number to start with.

## What this changes elsewhere

- **R214** (separate the factory from the Studio): BuilderPluss's factory builds the Studio; a firm's factory is mostly an app maker.
- **R22, R56** (clients, roles): a person is given an app on a project, not the whole Studio.
- **Playbooks** become one part inside an app, not the top-level saved thing.
- **R226, R233, R234**: test cases, thin playbooks and lessons that end as rules are the same idea seen from the harness side.

## A website app (R260, session 72)

The owner: "Thru the website admin login itself. Kinda dynamic website", then "A": the Studio is the admin, and the website stands on its own host. An app may keep a site (`site` in its definition): its sections and fields, a page template (`page.html`, filled by plain code with every value escaped), its starting words (`start.json`) and where to publish (`publishTo`). Its page has the **site** block: the draft by hand (words, lists, pictures), a Preview, **Publish**, every publish kept with **Put back**, and the receiver the host runs (one PHP file with the firm's key, downloaded from the page and uploaded beside the site's pages). Innowa drafts with `site_get` and `site_set`; publishing is a person's button, never a tool, and only the firm's knowledge keepers have it. Website words are a record, not code: no pull request. The first is `apps/website` for builderpluss.com (Hostinger web hosting).

## Open

- What an app file says, exactly (the table of parts above is a first draft).
- Which three apps come first. The guess: Drawing to model (desk), Site photos and snags (phone), Approvals and status (phone).
- Whether an app shows as its own tile on the project page, as Forms do in the Library.
- The phone side is not a request yet: the owner asked for a doc, not a request. The first declared app is (R239, done): see *Apps* in the app's `docs/architecture.md`.
