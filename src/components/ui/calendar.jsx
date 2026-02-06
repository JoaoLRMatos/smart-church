import * as React from "react";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { DayPicker, getDefaultClassNames } from "react-day-picker";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  variant = "default", // default | glass | soft
  ...props
}) {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      locale={ptBR}
      className={cn(
        // card base: padding, rounded, light border
        "group/calendar p-4 rounded-2xl bg-white transition-colors",
        variant === "glass" &&
          "backdrop-blur bg-white/60 supports-[backdrop-filter]:bg-white/40 shadow-lg",
        variant === "soft" &&
          "bg-gradient-to-br from-white via-gray-50 to-gray-100 shadow-sm",
        variant === "default" && "bg-white shadow-sm",
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString("default", { month: "short" }),
        formatCaption: (date) => {
          const formatted = format(date, "MMMM 'de' yyyy", { locale: ptBR });
          return formatted.charAt(0).toUpperCase() + formatted.slice(1);
        },
        ...formatters,
      }}
      classNames={{
        // A maioria das classes de layout aqui estão corretas e não precisam de alteração.
        // Removemos as chaves 'day_selected' e 'day_today' daqui, pois agora são controladas no CalendarDayButton.
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "flex gap-4 flex-col md:flex-row relative",
          defaultClassNames.months
        ),
        month: cn("flex flex-col w-full gap-4", defaultClassNames.month),
        nav: cn(
          "flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-7 aria-disabled:opacity-50 p-0 select-none",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-7 aria-disabled:opacity-50 p-0 select-none",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          // Cabeçalho mais neutro, sem fundo azul
          "flex items-center justify-center w-full px-2 py-1 rounded-xl mb-1 ",
          defaultClassNames.month_caption
        ),
        caption_label: cn(
          // Removido 'capitalize' para manter 'de' em minúsculas (ex: "Agosto de 2025")
          "select-none font-semibold text-base tracking-wide text-slate-700",
          defaultClassNames.caption_label
        ),
        table: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-slate-500 rounded-md flex-1 font-medium text-[0.65rem] uppercase tracking-wide select-none",
          defaultClassNames.weekday
        ),
        week: cn("flex w-full mt-2", defaultClassNames.week),
        day: cn(
          "relative w-full h-full p-0 text-center group/day aspect-square select-none",
          defaultClassNames.day
        ),
        outside: cn("text-muted-foreground/50", defaultClassNames.outside),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        // Root: ({ className, ...props }) => (
        //   <div className={cn("outline-none", className)} {...props} />
        // ),
        Chevron: ({ orientation }) => {
          if (orientation === "left")
            return <ChevronLeftIcon className="size-4" />;
          if (orientation === "right")
            return <ChevronRightIcon className="size-4" />;
          return <ChevronDownIcon className="size-4" />;
        },
        DayButton: CalendarDayButton, // A mágica acontece neste componente
        ...components,
      }}
      {...props}
    />
  );
}

// --- AQUI ESTÁ A MÁGICA PRINCIPAL ---
// Esta função controla a aparência de CADA botão de dia individualmente.
function CalendarDayButton({ className, modifiers, day, ...props }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);
  // Nem sempre 'day' vem como Date dependendo da versão/config do DayPicker
  const dateObj =
    day instanceof Date ? day : props.date instanceof Date ? props.date : null;
  const isWeekend = dateObj
    ? dateObj.getDay() === 0 || dateObj.getDay() === 6
    : false;

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      // Adicionamos o data-day para testes futuros
      // data-day={day.toISOString()}
      className={cn(
        "size-9 p-0 font-medium rounded-xl transition-all duration-200",
        "hover:bg-blue-50/80 focus-visible:ring-2 focus-visible:ring-blue-300/60",
        isWeekend && !modifiers.selected && "text-slate-400",
        modifiers.today &&
          !modifiers.selected &&
          "border border-blue-200 bg-blue-50 text-blue-700",
        modifiers.selected &&
          "bg-gradient-to-br from-cyan-300 to-blue-400 text-white shadow-md hover:shadow focus:bg-blue-600",
        modifiers.outside && "text-muted-foreground/50",
        modifiers.disabled &&
          "text-muted-foreground/50 opacity-50 hover:bg-transparent",
        className
      )}
      {...props}
    >
      {props.children}
      {modifiers.booked && !modifiers.selected && (
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-cyan-500 shadow [box-shadow:0_0_0_2px_theme(colors.white)] group-hover/day:scale-110 transition-transform" />
      )}
    </Button>
  );
}

export { Calendar };
