import { scenarioParagraph as source } from "../../game/scenarioDocument";
import { berryCopy } from "../../game/berryCopy";
import { parcelNames, recipientNames } from "../names";
import type { SceneContext, SceneDefinition, SceneOption } from "../types";
import { LastmileArt } from "./LastmileArt";

export const pipeCarrierResult = "Тяжело нагруженная машина без труда довезла подарок и трубы до берега реки, но перебраться на другую сторону не смогла. Для перевозки подарка пришлось вызывать вездеход-амфибию, а трубы вернуть на причал. В итоге — лишние расходы и потерянное время.";

export function lastmileOptions({ recipient }: SceneContext): SceneOption[] {
 const remote = recipient !== "arseniy";
 return [
  { id: "helicopter", label: "Подняться в воздух и быстро пролететь над болотами и реками.",
    result: ["Вертолет быстро преодолел все естественные преграды. Доставка обошлась недешево — зато вместе с вашим грузом удалось передать часть труб на месторождение.", ...(remote ? [source("056B051D").replace("чума/ мест, где обитает Хабт", recipient === "alva" ? "чума" : "мест, где обитает Хабт")] : [])],
    score: {energy:-4, empathy:remote ? -2 : 0, efficiency:4},
    sourceIds:["2D9B5DEE", "11ADFA69-text", ...(remote ? ["056B051D"] : []), "22D5F7AA"] },
  { id:"rover", label:"Выбрать машину, для которой болота и бездорожье — привычная среда.", result:["Вездеход уверенно преодолел болотные топи благодаря шинам со сверхнизким давлением.", "Даже река не стала препятствием — машина просто перешла в режим плавания и двинулась дальше, разбивая тонкий лед."],
    score:{energy:4,empathy:3,efficiency:5}, sourceIds:["42123CE2","06D090A1-text","333D692C"] },
  // Notion «Копирайтинг», редакция 01.12.
  { id:"robot", label:"Этот компактный ровер отлично доставляет багаж пассажиров в аэропортах — поможет и здесь. Дадим водителям отдохнуть!", result:["С небольшими препятствиями тележка справилась без проблем, но сложный рельеф оказался ей не по силам. В итоге она увязла в грунте, и пришлось вызывать спецтехнику."],
    score:{energy:-4,empathy:3,efficiency:-5}, sourceIds:["3B981493","5629AB4A","2289FF3B","67543BB5"] },

  { id:"pipe-carrier", label:"Выглядит надежно! Пусть захватит наш груз вместе с трубами.", result:[pipeCarrierResult],
    score:{energy:-5,empathy:0,efficiency:-3}, sourceIds:["4172314D","3052219F"] },
 ];
}
export const lastmileScene: SceneDefinition = {
 id:"lastmile", number:5, title:"Последние препятствия",
 product:"технологичные транспортные средства, которые использует «Снабжение»",
 intro:({recipient,parcel})=>[
  berryCopy(parcel, source("6B6E0ADA").replace("(имя персонажа)",recipientNames[recipient].dative)),
  source("4A484891"),source("5214BC84"),
  berryCopy(parcel, source("51C60484").replace("(название подарка)",parcelNames[parcel].genitive).replace("(имени персонажа)",recipientNames[recipient].dative)),
 ], options:lastmileOptions, Art:LastmileArt,
};
