import * as React from 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { cn } from '@/lib/utils';

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn('font-heading text-[13px] font-semibold leading-none text-foreground', className)}
    {...props}
  />
));
Label.displayName = 'Label';

export { Label };
