// SPDX-License-Identifier: AGPL-3.0-only
// Apprendre à dessiner — Copyright (C) 2026 LeCyberBreton
/** @file La pause entre deux tranches de travail : la page répond avant la suite (PERF-05). */

/** Laisse la page répondre, puis continue dans une autre tâche. */
export const nextTask = () => new Promise(resolve => setTimeout(resolve));
