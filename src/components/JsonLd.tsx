import { structuredJson } from "@/lib/structured-data";

export function JsonLd({nodes}:{nodes:readonly object[]}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredJson(nodes)}} />;
}

