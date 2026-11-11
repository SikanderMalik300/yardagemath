import { getCalculator } from "@/data/calculators";
import { buildMetadata } from "@/lib/seo";
import { CalculatorPage } from "@/components/calculator/CalculatorPage";
import { CrushedStoneCalculator } from "@/components/calculator/tools/CrushedStoneCalculator";

const cal = getCalculator("crushed-stone-calculator")!;

export const metadata = buildMetadata({
  title: cal.title,
  description: cal.metaDescription,
  path: `/${cal.slug}/`,
  absoluteTitle: true,
});

export default function Page() {
  return (
    <CalculatorPage cal={cal}>
      <CrushedStoneCalculator />
    </CalculatorPage>
  );
}
