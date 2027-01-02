# Get started

Ippo is a web app that teaches one small idea at a time, and brings it back before you forget it. This guide is for people who want to improve it. If you'd like to learn with it, [open Ippo](https://tiago.santos.com.pt/ippo/) instead.

## Choose what to do

You don't need to be a programmer to help. The first three only need a browser and a free GitHub account.

| You'd like to                             | Start here                                                                                                     |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Say whether a lesson is right and clear   | [Review a lesson](https://github.com/tvcsantos/ippo/blob/main/CONTRIBUTING.md#review-a-lesson-without-coding)  |
| Fix a typing mistake or a wrong answer    | [Edit it on GitHub](https://github.com/tvcsantos/ippo/blob/main/CONTRIBUTING.md#fix-a-small-mistake-on-github) |
| Suggest a lesson or a course              | [Fill in the form](https://github.com/tvcsantos/ippo/issues/new?template=new-content.yml)                      |
| Write a lesson                            | [Add a lesson](./content/add-lesson.md), after the setup below                                                 |
| Add a question, a drawing or a comparison | [Add to a lesson](./content/extend-lesson.md), after the setup below                                           |
| Put Ippo into your language               | [Translate](./content/translate.md), after the setup below                                                     |
| Fix or improve the app                    | [Architecture](./architecture/overview.md), after the setup below                                              |

Reviewing helps most. An AI model drafted the lessons, and nobody but the author has reviewed them yet.

## Set up the project

You need Git and [Node.js](https://nodejs.org) 24 or later. Everything else is installed by the third command.

```bash
git clone https://github.com/tvcsantos/ippo.git
cd ippo
npm ci
npm run dev
```

Open the address it prints, usually `http://localhost:5173`. You should see the welcome screen. Changes to lessons and to the app appear as you save them.

To send your changes back, [fork the project](https://github.com/tvcsantos/ippo/fork) first, and clone your fork instead.

[Development](./contributing/development.md) lists the other commands, and what the full set of checks needs.

## Words used in this guide

| Word       | Meaning                                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------- |
| Course     | One subject, such as Rust. It's made of units, and a unit is made of lessons                   |
| Step       | One screen of a lesson: an explanation or an exercise                                          |
| Concept    | One thing to learn, such as "Moves". Exercises test concepts, and reviews bring them back      |
| Mode       | How a lesson is adapted to the learner, such as "From scratch" or "Refresher"                  |
| Checkpoint | The last lesson of a unit, with only exercises                                                 |
| Session    | One lesson, review or placement quiz, from start to finish                                     |
| Level      | How well a learner knows a concept, from 0 to 5. The levels that come from XP are separate     |
| Event      | A record of something the learner did, such as answering. All progress is calculated from them |
