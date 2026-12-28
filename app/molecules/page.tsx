import fs from "node:fs";
import path from "node:path";
import ShowcaseClient, { type OscShowcaseData } from "@/components/ShowcaseClient";

export const metadata = {
  title: "OPV 核验分子库与零泄漏基准 | OSC Papers Daily",
  description:
    "脱敏自采有机太阳能电池物理守恒器件统计、标准化 n=1 SMILES 分子库（opv.molecule.v1）与零泄漏时间盲测基准。",
};

function loadShowcaseData(): OscShowcaseData {
  const filePath = path.join(process.cwd(), "data", "osc_showcase.json");
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as OscShowcaseData;
}

export default function MoleculesShowcasePage() {
  const data = loadShowcaseData();
  return <ShowcaseClient data={data} />;
}
