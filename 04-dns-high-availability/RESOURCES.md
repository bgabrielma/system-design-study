# DNS high availability: resources

Every source here was opened on 2026-12-24. "Checked" means the passages for that lesson were read.

## Knowledge

### Lesson 1: HA vocabulary (checked)
- [AWS: Availability with redundancy](https://docs.aws.amazon.com/whitepapers/latest/availability-and-beyond-improving-resilience/availability-with-redundancy.html)
  **Primary read for this lesson.** Use for: two copies at 99% give 99.99%, only if they fail independently.
- [Google SRE book: Availability table](https://sre.google/sre-book/availability-table/)
  Use for: downtime per year for each number of nines. [Chapter 3, Embracing Risk](https://sre.google/sre-book/embracing-risk/) covers each extra nine as a factor of ten.
- [Google Cloud: Build highly available systems](https://docs.cloud.google.com/architecture/framework/reliability/build-highly-available-systems)
  Use for: single points of failure.
- [RFC 2182: Selection and Operation of Secondary DNS Servers](https://www.rfc-editor.org/rfc/rfc2182.html)
  Use for: copies that fail together (§3.1), at least two servers (§5).
- [RFC 1034: Domain Names, Concepts and Facilities](https://www.rfc-editor.org/rfc/rfc1034.html) and [RFC 9499: DNS Terminology](https://www.rfc-editor.org/rfc/rfc9499.html)
  Use for: what each DNS piece does (RFC 1034 §2.4, §3.6, §4.1, §5; RFC 9499 §6).

### Lesson 2: health checks and failover (checked)
- [Route 53: How Amazon Route 53 checks the health of your resources](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/welcome-health-checks.html)
  **Primary read for this lesson.** Use for: counting failures in a row. Vendor source.
- Route 53 details: [health status](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-determining-health-of-endpoints.html), [health check settings](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/health-checks-creating-values.html), [active-passive failover](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/dns-failover-types.html), [failover record values](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-values-failover.html), [TTL choice](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/best-practices-dns.html)
  Use for: checks every 10 or 30 seconds, the default threshold of 3, primary and secondary records, a TTL of 60 seconds or less.
- [RFC 1034: Domain Names, Concepts and Facilities](https://www.rfc-editor.org/rfc/rfc1034.html)
  Use for: TTL (§3.6), cache first (§5.3.3).
- [RFC 8767: Serving Stale Data to Improve DNS Resiliency](https://www.rfc-editor.org/rfc/rfc8767.html)
  Use for: some resolvers use expired copies (§1).
- [AWS Reliability Pillar, REL10-BP01](https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/rel_fault_isolation_multiaz_region_system.html)
  Use for: multi-region. AWS marks this page as "historical reference only".

### Lesson 3: multi-DNS (checked)
- [RFC 2182: Selection and Operation of Secondary DNS Servers](https://www.rfc-editor.org/rfc/rfc2182.html)
  **Primary read for this lesson** (§3). Use for: equal servers, avoiding one shared failure (§3.1), the cost of silent servers (§4).
- [RFC 1034: Domain Names, Concepts and Facilities](https://www.rfc-editor.org/rfc/rfc1034.html)
  Use for: several servers per zone (§4.1), the parent's list (§4.2.1), one reply with the whole list (§4.3.2), timeout and retry (§5.3.3).
- [RFC 8901: Multi-Signer DNSSEC Models](https://www.rfc-editor.org/rfc/rfc8901.html)
  Use for: surviving the failure of one provider (§1), keeping records identical (§2).
- [Route 53: NS and SOA records](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/SOA-NSrecords.html)
  Use for: four name servers with four endings, all from one provider. Vendor example.

### Lesson 4: anycast (checked)
- [RFC 4786: Operation of Anycast Services](https://www.rfc-editor.org/rfc/rfc4786.html)
  **Primary read for this lesson** (§4.4.1). Use for: definition (§2, §3.1), stable routes (§4.1), withdrawing a route (§4.4.1), same data everywhere (§4.6).
- [RFC 7094: Architectural Considerations of IP Anycast](https://www.rfc-editor.org/rfc/rfc7094.html)
  Use for: "closest" in routing terms (§1), why withdrawal is needed (§2.3), broken TCP connections (§3.1, §4.2).
- [RFC 4271: BGP-4](https://www.rfc-editor.org/rfc/rfc4271.html)
  Use for: withdrawn routes (§3.1), choosing the best route (§9.1.2, §9.1.2.2), delay between updates (§9.2.1.1).
- [RFC 5737: IPv4 Address Blocks Reserved for Documentation](https://www.rfc-editor.org/rfc/rfc5737.html)
  Use for: the example addresses (§3).

### Lesson 5: CDN and multi-CDN (checked)
- [Azure: Mission-critical global content delivery](https://learn.microsoft.com/en-us/azure/architecture/guide/networking/global-web-applications/mission-critical-content-delivery)
  **Primary read for this lesson.** Use for: two CDNs with the same origin, and the empty cache at failover ("Cache fill", "Tradeoffs"). Vendor source.
- [RFC 9111: HTTP Caching](https://www.rfc-editor.org/rfc/rfc9111.html)
  Use for: POST goes to the origin (§4), fresh and stale (§4.2), checking a stale copy (§4.3), max-age (§5.2.2.1).
- [CloudFront: How CloudFront delivers content](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/HowCloudFrontWorks.html)
  Use for: what an edge does with and without a copy. Vendor source.
- [Cloudflare: Cache responses](https://developers.cloudflare.com/cache/concepts/cache-responses/)
  Use for: the names HIT and MISS.
- [RFC 7336: Framework for CDN Interconnection](https://www.rfc-editor.org/rfc/rfc7336.html)
  Use for: DNS redirection waits for the TTL (§2.1.1).
- [AWS: Multiple CDNs for video streaming, part 1](https://aws.amazon.com/blogs/networking-and-content-delivery/using-multiple-content-delivery-networks-for-video-streaming-part-1/)
  Use for: a failed edge is replaced by another one. Vendor source.
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
  Use for: origin server (§3.6), unsafe methods such as POST (§9.2.1, §9.3.3).
- [CloudFront: Manage how long content stays in the cache](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html)
  Use for: a stale copy is checked with the origin, which can answer "not modified". Vendor source.

## Gaps
- The reference cheat sheet and glossary for this topic are not written yet.
