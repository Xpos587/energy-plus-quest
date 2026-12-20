import { basketTitle } from "./berryCopy";
import { scenarioParagraph } from "./scenarioDocument";
// Canonical Markdown player copy; visual and mechanic blocks are rejected.
// Only grammatical placeholders and paragraph edges change.
const paragraph = (id: string) => scenarioParagraph(id).trim()
  .replaceAll("%имя получателя%", "{recipient}")
  .replaceAll("%название посылки%", id === "512D2AEE" ? "{parcelGenitive}" : "{parcel}")
  .replaceAll("%выбранную посылку%", "{parcel}")
  .replaceAll("%Посылку%", "{parcel}")
  .replaceAll("№герой%", "{recipientDative}");
const intro = paragraph("2A80D000");
const prompt = intro.slice(intro.lastIndexOf(". ") + 2);
export const sourceCopy = {
  profileHeading: "Кто отправится в путь?", profiles: ["Студент", "Профессиональный логист"],
  recipientHeading: "Выберите получателя", recipients: ["Майма", "Хабт", "Арсений"],
  parcelHeading: "Что будет в посылке?", parcels: ["Фотоаппарат", basketTitle, "Лодка"],
  carrierPrompt: prompt, carrierBriefing: intro.slice(0, -prompt.length).trim(),
  carrierAutoSelect: scenarioParagraph("3B38D1EB", "mixed").replace(/^Кнопка «|»$/g, ""),
  outcomes: {
    // Notion «Копирайтинг», редакция 01.12.
    old: { heading: "", body: "Фура, которую вы выбрали, повидала виды. Теперь она сломалась в пути. В итоге ее задержали на сервисе. Теперь {recipient} на неделю позже получит посылку." },
    near: { heading: "", body: paragraph("512D2AEE").replace(/^Близко — не значит быстро! /u, "").replace("на 3 дня", "на три дня") },
    // Heading «Два водителя лучше одного!» is shown above (carrierHeadings); repeating it in the body read twice (owner 07.12).
    crew: { heading: "", body: "Перевозчик предоставил вам фуру сразу с двумя водителями. Они работали посменно, поэтому машина почти не останавливалась и добралась до Лабытнанги на три дня раньше срока. Правда, такая перевозка обошлась дороже обычной, так что на следующих этапах вам лучше сэкономить." },
    // Teo 08.12 (chat): this screen was never reviewed in Notion; his text replaces the scenario copy.
    express: { heading: "", body: "Выбрать машину помогла цифровая платформа Express.\n\nExpress — как агрегатор такси, но для промышленности. Он выбирает самое выгодное предложение от проверенных перевозчиков и формирует нужные документы.\n\nВ итоге {parcel} доставила компания с высоким рейтингом, двумя водителями в фуре и подходящей стоимостью — теперь подарок приедет к {recipientDative} на неделю раньше." },
  },
} as const;
