![Ippo. Small steps. Big skills.](docs/images/banner.png)

<p align="center">
  <a href="https://github.com/tvcsantos/ippo/actions/workflows/checks.yml"><img alt="Status of the checks on main" src="https://img.shields.io/github/actions/workflow/status/tvcsantos/ippo/checks.yml?branch=main&label=checks"></a>
  <a href="https://github.com/tvcsantos/ippo/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/tvcsantos/ippo"></a>
  <a href="https://github.com/tvcsantos/ippo/releases/latest"><img alt="Release date" src="https://img.shields.io/github/release-date/tvcsantos/ippo"></a>
  <a href="LICENSE"><img alt="Code licence" src="https://img.shields.io/github/license/tvcsantos/ippo?label=code%20licence"></a>
</p>

# Ippo

Ippo is a free web app for learning something new in short daily lessons. You can start with the Rust programming language, how AI works, or the basics of electricity and electronics.

**[Open Ippo](https://tiago.santos.com.pt/ippo/)** · [Quick start](#quick-start) · [Developer guide](https://tiago.santos.com.pt/ippo/docs/)

**Watch the introduction** (52 seconds)

https://github.com/user-attachments/assets/6b848cf0-9f5a-4b8c-8829-ef27a5abea8f

> [!NOTE]
> Ippo is in early development. There are four courses so far, Rust with 51 draft lessons, AI basics with 7, Electricity basics with 22 and Electronics basics with 21. The community hasn't reviewed them yet. See the [current limitations](docs/limitations.md).

> **Why Ippo?** _Ippo_ (一歩) is Japanese for "one step". Mastering something comes from small, steady steps, so that's all Ippo asks of you each day.

## Motivation

Remember the last thing you were going to learn? The first evening went well. Then came a busy week, and when you opened the book again, chapter three made no sense because chapter two had slipped away. So you went back to page one, again.

It happens with a programming language, the history of a place you're about to visit, or the music theory you always meant to pick up. Finding material is rarely the hard part. Finding the time is, and so is holding on to what you learned, or sitting through the basics you already know to reach the part you don't.

Ippo turns that mountain into steps you can take over a coffee. You learn one idea, use it straight away, and meet it again before it fades. If you already know some of the subject, you can start further along. If you get something wrong, you find out why and try again. Rust, AI, electricity and electronics are the first paths, and Ippo is built so that others can follow.

## Key features

- **Remember what you learned last week.** Ippo brings ideas back when you're about to forget them, so you don't have to return to page one after a busy week.
- **Fit learning into a spare moment.** Most lessons and reviews take under 10 minutes. Stop halfway through one when your train arrives, and pick it up at the same step later.
- **Skip what you already know.** Answer a few questions first, and Ippo suggests where to start. If you know Kotlin, you can also see how Rust compares.
- **Learn from a wrong answer.** Mix up two names in a program and Ippo tells you where to look. You never run out of tries, and you can practise your mistakes later.
- **Keep going without a connection.** Once you've started a course, its lessons also work on a plane or in a tunnel.
- **Keep your learning to yourself.** Start learning free, without an account, ads or tracking. Your progress stays on your device.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/lesson-dark.png">
    <img alt="An Ippo exercise asking why a short Rust program doesn't compile. The chosen answer is wrong, so Ippo explains the mistake and offers another try, the answer or a hint." src="docs/images/lesson-light.png" width="640">
  </picture>
</p>

## Quick start

Finish your first lesson in about five minutes. You only need a web browser, on a phone or a computer. You don't need to know how to program.

1. **[Open Ippo](https://tiago.santos.com.pt/ippo/).** There's nothing to install.
2. **Choose what and how you want to learn.** Pick a course, such as **Rust** or **Electricity basics**, then **From scratch** if you're new to the subject. The other choices suit people who already know some of it, and you can switch later in **Settings**.
3. **Set a daily goal.** Leave it at **1 session**, which means one lesson or one review a day. Then choose **Start learning**.
4. **Choose Start lesson.** In Rust it's **Variables**, for example, and in Electricity basics it's **Circuits**. Read the short explanation and choose **Continue**.
5. **Answer the questions.** Choose **Check answer** after each one. If you're stuck, **Show hint** helps without giving the answer away. After a mistake, choose **Try again**.

When you see **Lesson complete**, you've taken your first step. You'll see what you practised and which questions deserve another look. Choose **Back to home**, and Ippo suggests what to do next.

> [!TIP]
> Your progress is saved only in this browser. To keep a copy or move to another device, choose **Download backup** in **Settings**.

Something not working, or an answer marked wrong that shouldn't be? Check the [current limitations](docs/limitations.md) or [report a problem](CONTRIBUTING.md#report-a-problem). To run your own copy of Ippo, see [hosting](docs/contributing/development.md#host-your-own-copy).

## Development

You'll need Git and [Node.js](https://nodejs.org) 24 or later.

### Set up the project

```bash
git clone https://github.com/tvcsantos/ippo.git
cd ippo
npm ci
```

### Test and build

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

Every command should finish without errors. The built app is then in `dist/`.

### Run locally

```bash
npm run dev
```

Open the address it prints, usually <http://localhost:5173>. You should see the welcome screen, and your changes appear as you save them.

The [development guide](docs/contributing/development.md) covers the remaining checks, which also need Rust and test browsers, as well as hosting. To go further, read about the [architecture](docs/architecture/overview.md) or [write a lesson](docs/content/add-content.md).

## Contributing

Thanks for helping improve Ippo! Before you get started, take a look at our [contributing guide](CONTRIBUTING.md) and [Code of Conduct](CODE_OF_CONDUCT.md). You can help without writing code.

## Licence

Ippo's code is available under the [MIT License](LICENSE). The lessons in `content/` are under [CC BY-SA 4.0](content/LICENSE), and the Zen Maru Gothic font is under the [SIL Open Font License](public/zen-maru-gothic-license.txt).

The Ippo name, logo and mascot aren't covered by these licences. See [what you can do with them](TRADEMARKS.md).
