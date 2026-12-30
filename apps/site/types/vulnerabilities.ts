export type Severity = 'unknown' | 'low' | 'medium' | 'high' | 'critical';

export type RawVulnerability = {
  cve: Array<string>;
  ref?: string;
  vulnerable: string;
  patched?: string;
  description: string;
  overview: string;
  affectedEnvironments: Array<string>;
  severity: Severity;
};

export type Vulnerability = {
  url?: string;
} & Omit<RawVulnerability, 'ref'>;

// Major versions without any known vulnerability data have no entry
export type GroupedVulnerabilities = Partial<
  Record<string, Array<Vulnerability>>
>;
