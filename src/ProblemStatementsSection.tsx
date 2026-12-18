import type { ProblemStatement } from "./siteConfig";

type ProblemStatementsSectionProps = {
  statements: ProblemStatement[];
};

export default function ProblemStatementsSection({ statements }: ProblemStatementsSectionProps) {
  const releasedStatements = statements.filter((statement) => statement.released);

  return (
    <section className="section reveal problem-statements" id="problem-statements">
      <div className="section-heading">
        <span>Hackathon</span>
        <h2 className="doom-heading">Problem <em>Statements</em></h2>
        <p>Released here by the event team during the hackathon.</p>
      </div>
      {releasedStatements.length ? (
        <div className="problem-list">
          {releasedStatements.map((statement, index) => (
            <article className="problem-item" key={`${statement.title}-${index}`}>
              <h3>{statement.title}</h3>
              {statement.description && <p>{statement.description}</p>}
              {statement.url && <a href={statement.url} target="_blank" rel="noreferrer">Open problem statement</a>}
            </article>
          ))}
        </div>
      ) : <p className="upcoming">Problem statements have not been released yet.</p>}
    </section>
  );
}
