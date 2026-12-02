# Ubiquiti Firewall Syslog

A Cribl Stream pack that parses UniFi gateway kernel firewall syslog lines into
`fw_*` fields while preserving `_raw`. It can also add OCSF 1.3.0 Network
Activity class 4001 and Splunk CIM `Network_Traffic` fields.

This pack runs beside the unmodified upstream
[`criblpacks/cribl-ubiquiti-syslog`](https://github.com/criblpacks/cribl-ubiquiti-syslog)
pack. It adds parsing for the kernel firewall header and iptables key/value
tail. Events without that header pass through this pipeline unchanged.

The route matches events whose `sourcetype` is `ubiquiti:firewall`.

## Installation

Install `criblpacks/cribl-ubiquiti-syslog` unmodified, then install this pack
alongside it in Cribl Stream. Configure the input that receives kernel firewall
syslog to assign `sourcetype` `ubiquiti:firewall` so the pack route can match
those events.

## Usage

Matching firewall events gain fields for the chain, action, rule, interfaces,
addresses, ports, protocol, packet length, TTL, and MAC header. Numeric lengths,
ports, and TTL are emitted as numbers. The first value is kept when a key is
repeated, so `fw_len` uses the IP packet length when a UDP log has two `LEN`
keys. The original `_raw` line is retained.

Both output conversions are disabled by default. Enable either pack variable to
add its fields to parsed firewall events:

- `ocsf_enabled`: adds an OCSF 1.3.0 Network Activity object in `ocsf`.
- `cim_enabled`: adds Splunk CIM `Network_Traffic` fields.

The variables do not affect lines without the firewall header. The parsed
fields are available to downstream packs, including a destination pack that
may turn accepted flows into 60-second Splunk metrics.
