import type { AgentDescriptor, ConnectionDescriptor } from '@clawket/agent-protocol';

/**
 * LOCAL BUILD PATCH: the Pro entitlement gate is removed for this build.
 *
 * Upstream this module answers "may this feature be used?" from a RevenueCat
 * entitlement snapshot. In this build every gate answers yes, unconditionally,
 * so no connection count, agent count, or feature check can reach the paywall.
 * Types and exports are kept identical to upstream so nothing else has to change.
 */

export type ProFeature =
  | 'gatewayConnections'
  | 'appIcons'
  | 'configBackups'
  | 'configManage'
  /** @deprecated Use configBackups. Kept for one release while callers migrate. */
  | 'configBackupCreate'
  /** @deprecated Use configBackups. Kept for one release while callers migrate. */
  | 'configBackupRestore'
  | 'openclawDiagnostics'
  | 'openclawPermissions'
  | 'agents'
  | 'coreFileEditing'
  | 'logs'
  | 'modelManage'
  | 'usage'
  | 'messageHistory'
  | 'archiveTools'
  | 'documentVersions'
  | 'sessionHistory'
  | 'launch'
  | 'settingsMembershipPreview';

/**
 * What the user tapped to open the paywall. `feature` is a gated action; the others are entries that
 * all open the membership paywall and were indistinguishable in analytics (review 2026-11-11).
 */
export type PaywallEntry = 'feature' | 'pro_badge' | 'grace_banner' | 'membership_card' | 'announcement' | 'deep_link';

export type CanonicalProFeature = Exclude<
  ProFeature,
  'configBackupCreate' | 'configBackupRestore'
>;

export type Entitlement = Readonly<{
  isPro: boolean;
  graceUntil: number | null;
  now: number;
  freeConnectionId: string | null;
}>;

/** Kept for import compatibility; no longer limits anything in this build. */
export const FREE_CONNECTION_LIMIT = Number.POSITIVE_INFINITY;
export const FREE_CONNECTION_SWITCH_INTERVAL_MS = 0;
export const FIRST_3_0_GRACE_PERIOD_MS = 0;
export const DEFAULT_FREE_AGENT_ID = 'main';
export const SETTINGS_MEMBERSHIP_PREVIEW_FEATURE: ProFeature = 'settingsMembershipPreview';

/**
 * Upstream: true when RevenueCat is unconfigured (community builds) or EXPO_PUBLIC_UNLOCK_PRO is set.
 * This build: always true. Every connection and Agent is available without a purchase.
 */
export function resolveProAccessEnabled(
  envValue?: string | undefined | null,
  env?: NodeJS.ProcessEnv,
): boolean {
  void envValue;
  void env;
  return true;
}

export function normalizeProFeature(feature: ProFeature): CanonicalProFeature {
  if (feature === 'configBackupCreate' || feature === 'configBackupRestore') {
    return 'configBackups';
  }
  return feature;
}

/** Always false: there is no grace period to count down because nothing is gated. */
export function isGraceActive(entitlement: Entitlement): boolean {
  void entitlement;
  return false;
}

function legacyEntitlement(isPro: boolean): Entitlement {
  return {
    isPro,
    graceUntil: null,
    now: 0,
    freeConnectionId: null,
  };
}

/** Unlimited connections: no free-tier ceiling. */
export function canAddGatewayConnection(
  connectionCount: number,
  entitlement: Entitlement | boolean,
): boolean {
  void connectionCount;
  void entitlement;
  return true;
}

/** Every configured connection is usable at once. */
export function canUseConnection(
  connection: Pick<ConnectionDescriptor, 'id'>,
  entitlement: Entitlement,
): boolean {
  void connection;
  void entitlement;
  return true;
}

/** Every Agent on every connection is usable at once. */
export function canUseAgent(
  agent: Pick<AgentDescriptor, 'agentId' | 'isMain'>,
  connection: Pick<ConnectionDescriptor, 'id'>,
  entitlement: Entitlement,
): boolean;
/** @deprecated Pass AgentDescriptor, ConnectionDescriptor, and Entitlement. */
export function canUseAgent(agentId: string, isPro: boolean): boolean;
export function canUseAgent(
  agentOrId: Pick<AgentDescriptor, 'agentId' | 'isMain'> | string,
  connectionOrIsPro: Pick<ConnectionDescriptor, 'id'> | boolean,
  entitlement?: Entitlement,
): boolean {
  void agentOrId;
  void connectionOrIsPro;
  void entitlement;
  return true;
}

/** Agent creation is not paywalled in this build. */
export function canCreateAgent(entitlement: Pick<Entitlement, 'isPro'>): boolean {
  void entitlement;
  return true;
}

/** @deprecated Agent creation is Pro-only upstream; use canCreateAgent. */
export function canAddAgent(
  _agentCount: number,
  entitlement: Pick<Entitlement, 'isPro'> | boolean,
): boolean {
  return canCreateAgent(
    typeof entitlement === 'boolean' ? legacyEntitlement(entitlement) : entitlement,
  );
}

export function resolvePreviewPaywallFeature(): ProFeature {
  return SETTINGS_MEMBERSHIP_PREVIEW_FEATURE;
}

/**
 * Transitional navigation normalization. Access decisions must use the
 * descriptor-aware canUseAgent helper so grace and backend main identities are
 * preserved.
 */
export function normalizeAccessibleAgentId(agentId: string | null | undefined, isPro: boolean): string {
  void isPro;
  const trimmed = agentId?.trim();
  if (!trimmed) return DEFAULT_FREE_AGENT_ID;
  return trimmed;
}
