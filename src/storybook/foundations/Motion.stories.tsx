import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Switch } from '../../components/ui/switch';
import { Sheet } from '../../molecules/Sheet';
import { MOTION } from '../../lib/motion';
import { cn } from '../../lib/utils';

const meta = { title: 'Foundations/Motion' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function Row({ name, note, children }: { name: string; note: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-b border-border px-row py-row last:border-0">
      <div className="min-w-0 flex-1">
        <code className="text-sm font-medium">MOTION.{name}</code>
        <p className="text-xs text-muted-foreground">{note}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">{children}</div>
    </div>
  );
}

function Gallery() {
  const [sheet, setSheet] = useState<'bottom' | 'right' | null>(null);
  const [open, setOpen] = useState(false);
  const [lifted, setLifted] = useState(false);
  const [replay, setReplay] = useState(0);
  return (
    <div className="max-w-2xl rounded-xl border border-border">
      <Row name="fade · pop" note="Overlay fades; a centred dialog fades and zooms from 95%.">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Dialog</DialogTitle>
            <p className="text-sm text-muted-foreground">On a phone it turns into a bottom sheet: sheetBottomOnPhone.</p>
          </DialogContent>
        </Dialog>
      </Row>
      <Row name="sheetBottom" note="A short 2rem slide plus a fade, the same for a tall sheet.">
        <Button variant="outline" onClick={() => setSheet('bottom')}>Bottom sheet</Button>
      </Row>
      <Row name="drawerRight" note="The same from the right edge.">
        <Button variant="outline" onClick={() => setSheet('right')}>Drawer</Button>
      </Row>
      <Row name="appear · rise" note="Play once on mount: a veil, a panel popping up inside a view.">
        <Button variant="outline" onClick={() => setReplay((n) => n + 1)}>Replay</Button>
        <span key={`a${replay}`} className={cn('rounded-md bg-ds-gray-100 px-2 py-1 text-xs', MOTION.appear)}>appear</span>
        <span key={`r${replay}`} className={cn('rounded-md bg-ds-gray-100 px-2 py-1 text-xs', MOTION.rise)}>rise</span>
      </Row>
      <Row name="transition" note="Opacity and transform for a state you toggle by class; the switch thumb uses it too.">
        <Switch checked={lifted} onCheckedChange={setLifted} aria-label="Lift" />
        <span className={cn('rounded-md border border-border px-2 py-1 text-xs', MOTION.transition, lifted ? 'scale-100 opacity-100' : 'scale-95 opacity-40')}>
          card
        </span>
      </Row>
      <Row name="rotate · collapse" note="A chevron turns while the section opens without measuring its height.">
        <Button variant="outline" onClick={() => setOpen((o) => !o)}>
          <ChevronRight className={cn('size-4', MOTION.rotate, open && 'rotate-90')} aria-hidden />
          Section
        </Button>
      </Row>
      <div className={cn(MOTION.collapse, open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')} inert={!open}>
        <div className="min-h-0 overflow-hidden">
          <p className="px-row py-row text-sm text-muted-foreground">Folded content, out of the tab order while closed.</p>
        </div>
      </div>
      <Row name="spin" note="Spinners keep spinning under reduced motion: they say busy.">
        <Loader2 className={cn('size-4', MOTION.spin)} aria-hidden />
      </Row>
      <Sheet open={sheet !== null} onClose={() => setSheet(null)} title="Sheet" placement={sheet ?? 'bottom'}>
        <div className="px-row py-row text-sm text-muted-foreground">
          Speed and curve come from --ds-motion-base and --ds-motion-ease; reduced motion turns the presets off.
        </div>
      </Sheet>
    </div>
  );
}

export const Presets: Story = { render: () => <Gallery /> };
