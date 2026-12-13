import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '#components/ui/alert-dialog';
import { cn } from '#lib/utils';
import * as React from 'react';

import { useT } from '../../theming/i18n';

export interface ConfirmOptions {
  icon?: React.ReactNode;
  title?: React.ReactNode;
  content?: React.ReactNode;
  okText?: string;
  cancelText?: string;
  okButtonProps?: { danger?: boolean };
  onOk?: () => void;
  onCancel?: () => void;
}

interface ConfirmItem extends ConfirmOptions {
  id: number;
}

type ConfirmGlobalState = {
  seq: number;
  items: ConfirmItem[];
  listeners: Set<(items: ConfirmItem[]) => void>;
};

/**
 * State lives on globalThis so dev-server HMR (which re-evaluates this
 * module) keeps pending confirms and live subscribers across reloads.
 */
const confirmState = ((globalThis as Record<string, unknown>).__JDM_CONFIRM_STATE ??= {
  seq: 0,
  items: [] as ConfirmItem[],
  listeners: new Set<(items: ConfirmItem[]) => void>(),
}) as ConfirmGlobalState;

const emitConfirms = () => confirmState.listeners.forEach((listener) => listener(confirmState.items));

const openConfirm = (options: ConfirmOptions) => {
  confirmState.items = [...confirmState.items, { ...options, id: ++confirmState.seq }];
  emitConfirms();
};

const closeConfirm = (id: number) => {
  confirmState.items = confirmState.items.filter((item) => item.id !== id);
  emitConfirms();
};

interface AppContextValue {
  modal: { confirm: (options: ConfirmOptions) => void };
}

const AppContext = React.createContext<AppContextValue>({
  modal: { confirm: openConfirm },
});

export const ConfirmHost: React.FC = () => {
  const t = useT();
  const [items, setItems] = React.useState<ConfirmItem[]>(confirmState.items);
  React.useEffect(() => {
    confirmState.listeners.add(setItems);
    return () => {
      confirmState.listeners.delete(setItems);
    };
  }, []);

  return (
    <>
      {items.map((item) => (
        <AlertDialog key={item.id} defaultOpen>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{item.title}</AlertDialogTitle>
              {item.content ? <AlertDialogDescription render={<div>{item.content}</div>} /> : null}
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => {
                  item.onCancel?.();
                  closeConfirm(item.id);
                }}
              >
                {item.cancelText ?? t('common.cancel')}
              </AlertDialogCancel>
              <AlertDialogAction
                variant={item.okButtonProps?.danger ? 'destructive' : 'default'}
                onClick={() => {
                  item.onOk?.();
                  closeConfirm(item.id);
                }}
              >
                {item.okText ?? t('common.ok')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ))}
    </>
  );
};

const AppProvider: React.FC<{ children?: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({
  children,
  className,
  style,
}) => (
  <AppContext.Provider value={{ modal: { confirm: openConfirm } }}>
    <div className={cn('h-full', className)} style={style}>
      {children}
    </div>
  </AppContext.Provider>
);

// ConfirmHost 单源挂载在 theme.tsx（JdmConfigProvider 的岛内子树）——此处不再
// 自渲染：与 theme.tsx 双宿主会对同一 confirmState 双弹窗（且岛外宿主 portal
// 落 body 位置漂移）。裸 AppProvider 宿主须自挂 ConfirmHost（2.0 起必须挂岛，
// JdmConfigProvider 恒在）。
export const App = Object.assign(AppProvider, {
  useApp: (): AppContextValue => React.useContext(AppContext),
});
