import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { lastmileScene, pipeCarrierResult } from "./index";
import { LastmileZones } from "./LastmileZones";
it("untried vehicles get one level row of arrows, not rings (Teo 07–08.12)", () => {
  const markup = renderToStaticMarkup(<LastmileZones />);
  const tops = [...markup.matchAll(/data-lastmile-arrow="[^"]+" style="left:[\d.]+%;top:([\d.]+)%/g)].map((m) => m[1]);
  expect(tops).toHaveLength(4);
  expect(new Set(tops).size).toBe(1);
  expect(markup).not.toContain("<circle");
});
for (const recipient of ["alva","khor","arseniy"] as const) for (const parcel of ["boat","camera","socks"] as const) {
 it(`${recipient}/${parcel}: canonical options, remote delivery and rescue`,()=>{
  const context={profile:"student" as const,recipient,parcel};
  const options=lastmileScene.options(context);
  expect(options.map(o=>o.label)).toEqual([
    "Подняться в воздух и быстро пролететь над болотами и реками.",
    "Выбрать машину, для которой болота и бездорожье — привычная среда.",
    "Этот компактный ровер отлично доставляет багаж пассажиров в аэропортах — поможет и здесь. Дадим водителям отдохнуть!",
    "Выглядит надежно! Пусть захватит наш груз вместе с трубами.",
  ]);
  expect(options[0].result).toHaveLength(recipient==="arseniy"?1:2);
  expect(options[0].score.empathy).toBe(recipient==="arseniy"?0:-2);
  expect(options[3].result).toEqual([pipeCarrierResult]);
  const markup=renderToStaticMarkup(<lastmileScene.Art context={context} selectedId="pipe-carrier" showResult />);
  expect(markup).toContain('data-rescue="rover"');
  expect(markup).not.toContain('data-rescue="drone"');
  const choices=renderToStaticMarkup(<lastmileScene.Art context={context} showResult={false} onSelect={()=>{}} />);
  expect(choices.match(/data-hotspot=/g)).toHaveLength(4);
  expect(choices).not.toContain("data-lastmile-label");
 });
}
