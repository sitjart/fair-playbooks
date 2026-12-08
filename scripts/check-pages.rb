# Check the built pages against the data they are made from.
#
# Each check compares what the source files say (module front matter, the
# files in _data) with what ended up in the built site (_site). No check names
# a particular city, talk or module, so they keep working as the content changes.
#
#   ruby scripts/check-pages.rb      (after `jekyll build`)

require 'yaml'
require 'date'
require 'cgi'

$failures = []

# Fail with a message that says what was expected and where to look
def expect(ok, message)
  $failures << message unless ok
end

# The visible text of a built page, without tags, with &amp; and friends decoded
def page_text(path)
  abort "Missing #{path} – did the build run?" unless File.exist?(path)
  CGI.unescapeHTML(File.read(path).gsub(/<[^>]+>/, ' ')).gsub(/\s+/, ' ')
end

def data(name)
  YAML.safe_load(File.read("_data/#{name}.yml"), permitted_classes: [Date]) || []
end

# 1. Module pages: the workshop materials come before the introductory prose
Dir['_site/modules/*/index.html'].each do |f|
  html = File.read(f)
  pack = html.index('class="workshop-pack"')
  prose = html.index('mod-prose')
  next unless pack && prose
  expect(pack < prose, "#{f}: the workshop materials should come before the intro text")
end

# 2. Home page: "On tour" names every confirmed visit and links to the events page
home_html = File.read('_site/index.html')
on_tour = home_html[/<section[^>]*\bid="on-tour"[^>]*>.*?<\/section>/m]
expect(on_tour, 'Home page: the On tour section is missing')
if on_tour
  tour_text = CGI.unescapeHTML(on_tour.gsub(/<[^>]+>/, ' '))
  data('visits').dig('confirmed', 'places').to_a.each do |v|
    expect(tour_text.include?(v['city']), "Home page: On tour does not name #{v['city']} (from _data/visits.yml)")
  end
  expect(on_tour.include?('/events/'), 'Home page: On tour does not link to the events page')
end

# 3. Events and news page: every visit and every news item in the data appears
events = page_text('_site/events/index.html')
visits = data('visits')
(visits.dig('confirmed', 'places').to_a + visits.dig('exploring', 'places').to_a).each do |v|
  expect(events.include?(v['city']), "Events page: visit to #{v['city']} is missing (from _data/visits.yml)")
end
data('news').each do |n|
  expect(events.include?(n['name']), "Events page: news item \"#{n['name']}\" is missing (from _data/news.yml)")
end
data('events').each do |e|
  expect(events.include?(e['name']), "Events page: event \"#{e['name']}\" is missing (from _data/events.yml)")
end

if $failures.empty?
  puts 'All page checks passed.'
else
  puts "#{$failures.size} problem(s):"
  $failures.each { |f| puts "  FAIL #{f}" }
  exit 1
end
