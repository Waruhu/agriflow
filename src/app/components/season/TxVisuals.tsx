import { SvgIcon, type SvgIconProps } from "@mui/material";

export function IconExpense(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M7 3h10a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V5a2 2 0 0 1 2-2Z" fill="currentColor" opacity="0.18" />
      <path d="M8 7h8v2H8V7Zm0 4h8v2H8v-2Zm0 4h5v2H8v-2Z" fill="currentColor" />
    </SvgIcon>
  );
}

export function IconActivity(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M4 13c2.5-5 6-8 8-8s5.5 3 8 8c-2.5 5-6 8-8 8s-5.5-3-8-8Z" fill="currentColor" opacity="0.18" />
      <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z" fill="currentColor" />
    </SvgIcon>
  );
}

export function IconHarvest(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M6 9c2 0 3.5 1.2 4.5 2.6C11.5 10.2 13 9 15 9c3 0 5 2.5 5 5.5S18 21 12 21 4 18.5 4 14.5 3 9 6 9Z" fill="currentColor" opacity="0.18" />
      <path d="M12 7c.7 0 1.3-.6 1.3-1.3S12.7 4.5 12 4.5 10.7 5.1 10.7 5.8 11.3 7 12 7Zm0 2c-3.9 0-7 2.2-7 5.5S8.1 20 12 20s7-2.2 7-5.5S15.9 9 12 9Zm0 2c2.8 0 5 1.3 5 3.5S14.8 18 12 18s-5-1.3-5-3.5S9.2 11 12 11Z" fill="currentColor" />
    </SvgIcon>
  );
}

export function IconSale(props: SvgIconProps) {
  return (
    <SvgIcon {...props} viewBox="0 0 24 24">
      <path d="M7 6h14l-2 9H9L7 6Z" fill="currentColor" opacity="0.18" />
      <path d="M6 4h2l1.2 6H20l-.7 3H9.6l-.2-1H6V4Zm4.5 16a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm7 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" fill="currentColor" />
    </SvgIcon>
  );
}

