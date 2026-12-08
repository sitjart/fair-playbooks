# Check the content files: modules, games and journeys.
#
# Reads the source files (no build needed) and reports:
#   1. Front matter  – required fields, a known status, values that exist in
#                      _data/choices.yml, step minutes that add up to the
#                      module's duration, pixel icons that exist
#   2. Images        – every slide image exists and has alt text and a credit;
#                      every file in assets/images is listed in its folder's
#                      CREDITS.md
#   3. House style   – no em dashes, middle dots or hyphens used as dashes, and
#                      titles and headlines in sentence case. Warnings only:
#                      a reviewer can fix style, and a contributor shouldn't
#                      see a failed check over a capital letter
#
# The rules come from the site's own files (choices, statuses, icons, credits)
# or are written out below, so anyone can see why something failed.
#
#   ruby scripts/check-content.rb

require 'yaml'
require 'date'
require 'json'

# Read every file as UTF-8, whatever the machine's language settings
Encoding.default_external = Encoding::UTF_8

$failures = []
def fail!(file, message) = $failures << "#{file}: #{message}"

# Front matter and body of a Markdown file with a YAML header
def read_content(path)
  text = File.read(path)
  _, header, body = text.split(/^---\s*$/, 3)
  [YAML.safe_load(header, permitted_classes: [Date]) || {}, body.to_s]
end

# ── Helpers ──────────────────────────────────────────────────────────────

# Call the block for every slide of every step, with a label saying where it is
def each_slide(steps)
  steps.each_with_index do |st, i|
    slides = st['slides'] || [st['slide']].compact
    slides.each_with_index { |sl, j| yield sl, "step #{i + 1}, slide #{j + 1}" }
  end
end

# Every string inside a YAML structure, with its key path
def strings(node, path = [])
  case node
  when String then [[path.join('.'), node]]
  when Hash   then node.flat_map { |k, v| strings(v, path + [k]) }
  when Array  then node.each_with_index.flat_map { |v, i| strings(v, path + [i]) }
  else []
  end
end

# Typography rules, applied to any text. Warnings, not failures (see the top).
def style(file, where, text)
  $warnings << "#{file}: #{where}: em dash (—); use a spaced en dash ( – )" if text.include?('—')
  $warnings << "#{file}: #{where}: middle dot (·); use a line break or a dash" if text.include?('·')
  # A hyphen with a space on both sides is being used as a dash
  $warnings << "#{file}: #{where}: hyphen used as a dash ( - ); use a spaced en dash ( – )" if text =~ /\S - \S/
  # Notes to ourselves belong in GitHub issues, not on the site. A warning,
  # not a failure: the words can also appear for good reasons.
  if (note = text[TODO_NOTES])
    $warnings << "#{file}: #{where}: \"#{note}\" reads like a to-do note; move it to an issue"
  end
end

# Words that start with a capital letter but shouldn't, in sentence case.
# Not counted: the first word, the first word after . ? ! or | (a new
# sentence or part), acronyms (all capitals), words with a digit, and names
# from scripts/style-names.txt (a name can be several words).
def capitalised_words(title, names)
  text = title.gsub(/\[([^\]]*)\]\((?:[^()\s]|\([^()\s]*\))*\)/, '\1')
  names.select { |n| n.include?(' ') }.each { |phrase| text = text.gsub(phrase, '') }
  found = []
  start = true
  text.split(/\s+/).each do |w|
    core = w.gsub(/\A[^[:alnum:]]+|[^[:alnum:]]+\z/, '')
    if core.empty?                     # a symbol on its own, like | or –
      start = true if w.include?('|')
      next
    end
    unless start || core =~ /\d/ || core == core.upcase || names.include?(core)
      found << core if core[0] =~ /[[:upper:]]/
    end
    start = w.match?(/[.?!|]\z/)
  end
  found.uniq
end

# Known problems that can't be fixed yet, with a reason (scripts/content-exceptions.json).
# They are reported as warnings; an exception that no longer happens is reported too.
$exceptions = JSON.parse(File.read('scripts/content-exceptions.json'))
$used = []
$warnings = []
def problem(file, rule, message)
  n = $exceptions.index { |e| e['file'] == file && e['rule'] == rule }
  return fail!(file, message) unless n
  $used << n
  $warnings << "#{file}: #{message} (known: #{$exceptions[n]['reason']})"
end

# Phrases that mark a note to ourselves rather than content for readers
TODO_NOTES = /\b(to be confirmed|to confirm|provisional|TBC|TBD|placeholder|will be drafted|when drafted|not yet defined|TODO)\b/i

# ── Rules from the site's own files ──────────────────────────────────────

choices  = YAML.safe_load(File.read('_data/choices.yml'))
statuses = YAML.safe_load(File.read('_data/statuses.yml')).keys + ['ready']
icons    = File.read('assets/js/pixel-icons.js').scan(/^\s{4}(\w+): \[/).flatten
# Words allowed a capital letter inside a title, beyond the first word:
# names of things (FAIR principles, tools, places, people). One per line.
names    = File.readlines('scripts/style-names.txt', chomp: true).reject { |l| l.empty? || l.start_with?('#') }

files = Dir['_modules/*.md'] + Dir['_activities/*.md'] + Dir['_journeys/*.md']

# ── 1. Front matter ──────────────────────────────────────────────────────

Dir['_modules/*.md'].each do |f|
  fm, = read_content(f)
  %w[title summary].each { |k| fail!(f, "missing `#{k}`") if fm[k].to_s.strip.empty? }
  fail!(f, "unknown status `#{fm['status']}` (see _data/statuses.yml)") if fm['status'] && !statuses.include?(fm['status'])

  # Values must be ones the session builder knows, or the module can't be matched
  choices.each do |field, options|
    known = options.map { |o| o['value'] }
    Array(fm[field]).each do |v|
      fail!(f, "`#{field}: #{v}` is not in _data/choices.yml") unless known.include?(v) || v == 'n-a'
    end
  end

  # Step times are ranges with an en dash, "25–35", that follow on from each
  # other from 0 and end at the module's duration. (See about/write-a-module.md.)
  # Rounding to 5 minutes is editorial advice, not a rule, so an odd length is
  # a warning for the author to consider, never a failure.
  steps = fm['session'] || []
  clock = 0
  steps.each_with_index do |st, i|
    label = "step #{i + 1} (#{st['title']})"
    fail!(f, "step #{i + 1} has no title") if st['title'].to_s.strip.empty?
    from, to = st['minutes'].to_s.match(/\A(\d+)–(\d+)\z/)&.captures&.map(&:to_i)
    if from.nil?
      fail!(f, "#{label}: `minutes` should be a range like \"25–35\", not #{st['minutes'].inspect}")
      clock = nil
      next
    end
    fail!(f, "#{label}: ends (#{to}) before it starts (#{from})") unless to > from
    fail!(f, "#{label}: starts at #{from}, but the step before ends at #{clock}") if clock && from != clock
    $warnings << "#{f}: #{label} lasts #{to - from} min; consider rounding to 5" unless (to - from) % 5 == 0
    clock = to
  end
  # The duration is where the last step ends
  if clock && clock > 0 && fm['duration']
    problem(f, 'duration', "steps end at #{clock} min but `duration` says #{fm['duration']}") unless clock == fm['duration']
  end

  each_slide(steps) do |sl, where|
    used = [sl['icon'], *Array(sl['cards']).map { |c| c['icon'] }].compact
    used.each { |name| fail!(f, "#{where}: no pixel icon called `#{name}` in assets/js/pixel-icons.js") unless icons.include?(name) }
  end
end

# ── 1b. Cross-references ─────────────────────────────────────────────────
# Journeys and prerequisites name modules by file name. If a module is renamed
# or removed, they must change too, or a journey quietly loses a step.

module_names = Dir['_modules/*.md'].map { |m| File.basename(m, '.md') }
Dir['_modules/*.md'].each do |f|
  fm, = read_content(f)
  Array(fm['prerequisites']).each do |pre|
    fail!(f, "prerequisite `#{pre}` is not a module in _modules/") unless module_names.include?(pre)
  end
end
Dir['_journeys/*.md'].each do |f|
  fm, = read_content(f)
  steps = Array(fm['journey_path'])
  fail!(f, 'has no modules in `journey_path`') if steps.empty?
  steps.each do |st|
    fail!(f, "`module: #{st['module']}` is not a module in _modules/") unless module_names.include?(st['module'])
  end
end

# Principle codes on steps must be ones _data/fair_principles.yml describes
known_principles = YAML.safe_load(File.read('_data/fair_principles.yml')).keys
Dir['_modules/*.md'].each do |f|
  fm, = read_content(f)
  (fm['session'] || []).each_with_index do |st, i|
    codes = Array(st['principles'])
    (st['slides'] || [st['slide']].compact).each { |sl| Array(sl['cards']).each { |c| codes += Array(c['principles']) } }
    codes.each do |code|
      fail!(f, "step #{i + 1}: no FAIR principle `#{code}` in _data/fair_principles.yml") unless known_principles.include?(code)
    end
  end
end

# FAIR tables in a module's text ("| **F1** persistent identifier |") use the
# same short label as _data/fair_principles.yml, so the site says one thing
principle_labels = YAML.safe_load(File.read('_data/fair_principles.yml')).transform_values { |v| v['label'] }
Dir['_modules/*.md'].each do |f|
  _, body = read_content(f)
  body.scan(/^\| \*\*([A-Z][0-9.]*)\*\* ([^|]+?) \|/).each do |code, label|
    want = principle_labels[code]
    fail!(f, "FAIR table: #{code} is labelled \"#{label}\"; _data/fair_principles.yml says \"#{want}\"") if want && label != want
  end
end

# Games use the same choices as modules for the session builder
Dir['_activities/*.md'].each do |f|
  fm, = read_content(f)
  choices.each do |field, options|
    known = options.map { |o| o['value'] }
    Array(fm[field]).each do |v|
      fail!(f, "`#{field}: #{v}` is not in _data/choices.yml") unless known.include?(v) || v == 'n-a'
    end
  end
end

# ── 2. Images ────────────────────────────────────────────────────────────

Dir['_modules/*.md'].each do |f|
  fm, = read_content(f)
  each_slide(fm['session'] || []) do |sl, where|
    $warnings << "#{f}: #{where}: a picture is still to add (#{sl['image_todo']})" if sl['image_todo'] && !sl['image']
    img = sl['image'] or next
    path = img['src'].to_s.sub(%r{^/}, '')
    fail!(f, "#{where}: image #{img['src']} does not exist") unless File.exist?(path)
    fail!(f, "#{where}: image has no `alt` text") if img['alt'].to_s.strip.empty?
    fail!(f, "#{where}: image has no `credit`") if img['credit'].to_s.strip.empty?
  end
end

# Big images make slides and pages slow, above all on a phone or a venue's
# wifi. A warning, so someone can choose to keep a large one on purpose.
MAX_IMAGE_KB = 400
Dir['assets/**/*.{jpg,jpeg,png,gif,webp,svg}'].reject { |f| f.include?('/vendor/') }.each do |img|
  kb = File.size(img) / 1024
  $warnings << "#{img}: #{kb} KB; compress or resize it below #{MAX_IMAGE_KB} KB" if kb > MAX_IMAGE_KB
end

Dir['assets/images/*/'].each do |dir|
  credits = File.join(dir, 'CREDITS.md')
  unless File.exist?(credits)
    fail!(dir, 'no CREDITS.md saying where these images come from')
    next
  end
  listed = File.read(credits)
  Dir[File.join(dir, '*')].each do |img|
    name = File.basename(img)
    next if name == 'CREDITS.md'
    fail!(credits, "#{name} is not listed") unless listed.include?(name)
  end
end

# ── 3. House style ───────────────────────────────────────────────────────

files.each do |f|
  # A file kept word for word as someone submitted it is not edited to house
  # style; content-exceptions.json says which, and why
  n = $exceptions.index { |e| e['file'] == f && e['rule'] == 'house-style' }
  if n
    $used << n
    $warnings << "#{f}: house style not checked (known: #{$exceptions[n]['reason']})"
    next
  end
  fm, body = read_content(f)
  # Every piece of text in the front matter, with where it came from
  strings(fm).each do |key, text|
    style(f, key, text)
  end
  body.each_line.with_index do |line, n|
    next if line.start_with?('    ', "\t") # code
    style(f, "line #{n + 1} of the text", line)
  end

  # Titles and headlines in sentence case
  titles = [['title', fm['title']]]
  (fm['session'] || []).each_with_index do |st, i|
    titles << ["step #{i + 1} title", st['title']]
    each_slide([st]) do |sl, _|
      titles << ["step #{i + 1} headline", sl['headline']]
      Array(sl['cards']).each { |c| titles << ["step #{i + 1} card title", c['title']] }
    end
  end
  titles.each do |where, t|
    next unless t.is_a?(String)
    bad = capitalised_words(t, names)
    $warnings << "#{f}: #{where} \"#{t}\" is in title case (#{bad.join(', ')}). Use sentence case, or add a name to scripts/style-names.txt" if bad.any?
  end
end

# ── Report ───────────────────────────────────────────────────────────────

$exceptions.each_with_index do |e, n|
  $warnings << "Exception no longer needed, remove it from content-exceptions.json: #{e['file']} – #{e['rule']}" unless $used.include?(n)
end
$warnings.each { |w| puts "  WARN #{w}" }
if $failures.empty?
  puts 'All content checks passed.'
else
  puts "#{$failures.size} problem(s):"
  $failures.each { |m| puts "  FAIL #{m}" }
  exit 1
end

