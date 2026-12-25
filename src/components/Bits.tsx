import { content } from '../content';
import { CopyEmail } from './Intro';
import { Tile } from './Tile';

export function ContactTile({ i }: { i: number }) {
  const { contactHeading, email, links, languages, services } = content;
  return (
    <Tile i={i} className="contact grid gap-8 p-6 sm:p-8 md:grid-cols-[1fr_auto]">
      <div className="flex flex-col justify-between gap-6">
        <div>
          <h2 className="shift text-[28px] leading-8 font-semibold tracking-[-0.03em] text-balance sm:text-[34px] sm:leading-10">
            {contactHeading}
          </h2>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a href={`mailto:${email}`} className="link text-[17px]">
              {email}
            </a>
            <CopyEmail className="btn btn-solid" label="Copy email address" />
          </p>
        </div>
        <ul className="flex flex-wrap gap-2">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="btn btn-soft">
                {l.label}
                <span aria-hidden="true" className="opacity-50">↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col justify-between gap-6 md:min-w-[240px] md:border-l md:border-ink/10 md:pl-8">
        <div>
          <h3 className="text-[13px] text-muted">I can help with</h3>
          <ul className="mt-2 grid gap-1.5">
            {services.map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-muted">Speaks {languages}</p>
      </div>
    </Tile>
  );
}
