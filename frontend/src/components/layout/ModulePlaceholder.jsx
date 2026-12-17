import { Construction } from "lucide-react";

function ModulePlaceholder({ title }) {
  return (
    <section className="module-placeholder" aria-labelledby="module-placeholder-title">
      <span className="module-placeholder-icon">
        <Construction aria-hidden="true" />
      </span>
      <div>
        <h2 id="module-placeholder-title">{title}</h2>
        <p>This section is ready for its feature implementation.</p>
      </div>
    </section>
  );
}

export default ModulePlaceholder;
