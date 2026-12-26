'use server';

import { revalidatePath } from 'next/cache';

export async function regenerateBulletin(): Promise<void> {
  revalidatePath('/isr');
  revalidatePath('/isr/mercados/[id]', 'page');
}