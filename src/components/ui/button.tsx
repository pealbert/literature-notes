import { Button as ButtonPrimitive } from "@base-ui/react/button";

import { buttonVariants } from "@/constants/button";
import { cn } from "@/lib/utils";
import type { ButtonProps } from "@/types";

function Button({ className, variant = "default", size = "default", ...props }: ButtonProps) {
	return (
		<ButtonPrimitive
			data-slot="button"
			className={cn(buttonVariants({ variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
