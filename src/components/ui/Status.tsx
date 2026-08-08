import { title } from '../../lib/format.js';
import type { Status as StatusType } from '../../lib/types.js';

export function Status({ status }: { status: StatusType }) {
  return <span className={`status ${status}`}>{title(status)}</span>;
}
