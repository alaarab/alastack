import type { ReactNode } from "react";
import { Link } from "react-router";
import { siteMeta } from "../data/siteContent";
import styles from "../styles/Site.module.css";
import { Mark } from "./Mark";
import { SkipLink } from "./SkipLink";

/** Shared header, footer, and page shell for every route. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.pageShell}>
      <SkipLink />
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.wordmark}>
            <Mark className={styles.mark} />
            {siteMeta.name}
          </Link>
          <nav className={styles.nav} aria-label="Primary">
            <a href={`mailto:${siteMeta.supportEmail}`}>Contact</a>
          </nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          {/* The year is fixed at prerender time and can differ from the visitor's clock. */}
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {siteMeta.legalName}. All rights reserved.
          </p>
          <nav className={styles.footerNav} aria-label="Footer">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/support">Support</Link>
            <a href={`mailto:${siteMeta.supportEmail}`}>{siteMeta.supportEmail}</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
