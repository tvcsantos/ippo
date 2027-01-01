# Translate

Ippo can be shown in more than one language. English is the original, and every other language is a **translation** of it. You can translate one lesson at a time: until a lesson is translated, learners see it in English, with a note.

A language has its full code, such as `pt-PT` for European Portuguese, so that `pt-BR` can have its own words.

## The files

| File                                                       | Contains                                            |
| ---------------------------------------------------------- | --------------------------------------------------- |
| `src/messages/pt-PT.ts`                                    | The texts of the app, such as buttons               |
| `content/ai/translations/pt-PT/course.yaml`                | The names of the course, its units and its concepts |
| `content/ai/translations/pt-PT/units/<unit>/<lesson>.yaml` | One lesson                                          |

A translated lesson contains only words. Answers, code, the shapes in drawings, difficulty and the order of steps come from the English lesson, so you can't break them by accident, and learners keep their progress when they change the language.

## Translate a lesson

You need the project running on your computer. See the setup in the [README](https://github.com/tvcsantos/ippo#development).

1. **Create the file.** This copies the English text to where the translation belongs:

   ```bash
   npm run translation -- content/ai pt-PT models
   ```

   For the first lesson of a course, also create `course.yaml`, by leaving out the lesson.

2. **Replace the English text.** Keep everything before a colon as it is, because those are IDs and field names:

   ```yaml
   source: 5d0c1f2a-9be47c13
   review: unreviewed
   title: O que é um modelo
   steps:
     cups-at-twenty:
       prompt: Quantas chávenas prevê o modelo com 20 graus?
       text: Prevê [[cups]] chávenas.
       blanks:
         cups:
           label: Número de chávenas
   ```

   - Keep markers such as `[[cups]]`, and the signs around `code` and **bold** words.
   - In a `fill-text` exercise, `accept` lists the words that count as right. List every form that a good answer could take in your language. Answers that are numbers aren't in the file, because they're the same everywhere.
   - Translate the meaning, not each word. A question must have the same right answer, and a hint mustn't give away more than the original.

3. **Check it.** `npm run check:content` names everything that is missing or doesn't belong. Then play the lesson with `npm run dev`, after choosing the language in Settings.

Leave `review: unreviewed`. Someone else who speaks the language well changes it after reading the lesson. Ippo says that a lesson isn't reviewed until both the English lesson and its translation are.

### Code and technical terms

Keep code between backticks exactly as it is, and use the names from the code in your sentences. Keep a technical term in English if that's the word learners will meet in documentation and error messages, such as "ownership" in Rust. Explain the idea in your own language.

### Words in drawings

If a step has a drawing, its words are listed under `labels`, next to the description and caption. Keep the English on the left, and put the translation on the right:

```yaml
image:
  alt: Uma pilha e uma lâmpada acesa ligadas por dois fios.
  labels:
    Battery: Pilha
    Bulb on: Acesa
```

Words in a drawing don't wrap, so keep them about as short as the English ones. Look at the drawing in the app to see that they fit.

## When the English changes

`source` identifies the English version that the translation was made from. `npm run check:content` warns when it no longer matches:

| What changed in English                                                  | What learners see        |
| ------------------------------------------------------------------------ | ------------------------ |
| Only words                                                               | The existing translation |
| Anything else, such as an answer, a step, code or the words in a drawing | The lesson in English    |

A warning doesn't fail the check, so nobody has to speak every language to improve a lesson. To get rid of it, compare the translation with the English lesson, correct it, then run the command from step 1 again. It leaves your text alone, and updates `source`.

## Add a language

1. Add its code to `locales`, and its own name to `localeNames`, in `src/domain/content/locales.ts`.
2. Copy `src/messages/pt-PT.ts`, translate it, and add it to `src/messages/index.ts`. The compiler tells you if a text is missing.
3. Add it to `translated` in `tests/e2e/course.spec.ts`, which plays every translated course.
4. Check that the font for headings has every letter you need. Only the Latin characters are included, in `src/ui/styles/fonts.css`.
5. Translate at least one course, as described above.

Ippo follows the language of the browser until the learner chooses one. Without an exact match, it uses another variant of the same language: someone with a browser in `pt-BR` gets `pt-PT` until there is a `pt-BR`.
