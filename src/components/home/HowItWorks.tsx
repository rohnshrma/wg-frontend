import { Code2, FolderGit2, Sparkles, Video } from "lucide-react";

// Server component — static copy, no interactivity, so it costs no client JS.
// This answers "what will I actually be able to do?", which the course cards
// below can't: they list topics, and a topic list reads the same at every
// institute in the city.
const howItWorks = [
  {
    icon: Code2,
    title: "You write code in every class",
    body: "The trainer builds something, then you build the same thing while they walk the room. Questions get answered at the desk.",
  },
  {
    icon: FolderGit2,
    title: "You finish projects, not exercises",
    body: "Each course ends with work you keep and can show: something that runs, with your name on the repository.",
  },
  {
    icon: Sparkles,
    title: "AI tools are part of the coursework",
    body: "You use them the way a working developer does, including the places they get things wrong and you have to check.",
  },
  {
    icon: Video,
    title: "Every class is recorded",
    body: "Miss one and you catch up the same week. Students in the Gurugram classroom get the recordings too.",
  },
];

export default function HowItWorks() {
  return (
    <section className="section-padding bg-white">
      <div className="container-custom">
        <div className="max-w-2xl mb-12">
          <h2 className="heading-section text-text-primary mb-4">
            What a batch{" "}
            <span className="gradient-text">actually looks like</span>
          </h2>
          <p className="text-text-secondary text-lg leading-relaxed">
            Every institute in Gurugram lists the same topics. This is how the
            hours are spent.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
          {howItWorks.map((item, i) => (
            <div key={item.title} className="flex gap-4">
              <div className="shrink-0">
                <div className="w-11 h-11 rounded-xl bg-primary-50 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="text-base font-bold text-text-primary mb-1.5">
                  <span className="text-text-muted font-semibold mr-2">
                    0{i + 1}
                  </span>
                  {item.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
