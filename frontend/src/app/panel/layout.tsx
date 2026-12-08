import SessionGuard from '@/components/SessionGuard';
import PanelNavigation from './PanelNavigation';
import styles from './panel.module.css';

export default function PanelLayout({ children }: LayoutProps<'/panel'>) {
  return (
    <div className={styles.panel}>
      <SessionGuard />
      <main className="container flex-grow-1 py-4 py-md-5">{children}</main>
      <PanelNavigation />
    </div>
  );
}
