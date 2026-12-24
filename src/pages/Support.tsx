import { Link } from "react-router";
import { Layout } from "../components/Layout";
import { PageHead } from "../components/PageHead";
import { siteMeta } from "../data/siteContent";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import styles from "../styles/Site.module.css";

export function Support() {
  useDocumentTitle(`Support | ${siteMeta.name}`);

  return (
    <Layout>
      <div className={styles.container}>
        <PageHead title="Support" />
        <div className={`${styles.prose} ${styles.proseNarrow}`}>
          <p>
            For help with any Alastack product or app, email <a href={`mailto:${siteMeta.supportEmail}`}>{siteMeta.supportEmail}</a>.
          </p>
          <p>Include the product or app name, its version, your device and operating system, and what happened.</p>
          <p>We reply by email, typically within two business days.</p>
          <p>
            <Link to="/privacy">Privacy policy</Link> and <Link to="/terms">Terms of use</Link>
          </p>
        </div>
      </div>
    </Layout>
  );
}
