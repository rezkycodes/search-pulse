'use strict';

import Clutter from 'gi://Clutter';
import Cogl from 'gi://Cogl';
import GLib from 'gi://GLib';
import Shell from 'gi://Shell';

// GNOME 51 replaced ShaderEffect.set_shader_source() with the
// get_static_snippet vfunc. GJS rejects unknown vfuncs, so a method only gets
// that name where the vfunc exists.
export const snippetVfunc = Clutter.ShaderEffect.prototype.set_shader_source
  ? '_unusedStaticSnippet'
  : 'vfunc_get_static_snippet';

/// Builds the Cogl snippet from the .glsl file next to the effect module.
export const createSnippet = (moduleUrl) => {
  const [path] = GLib.filename_from_uri(moduleUrl.replace(/\.js$/, '.glsl'));
  const source = Shell.get_file_contents_utf8_sync(path);

  // a snippet takes the declarations and the body of main() separately
  const [, declarations, body] = source.match(
    /^([\s\S]*?)void\s+main\s*\(\s*\)\s*\{([\s\S]*)\}\s*$/,
  );
  const snippet = Cogl.Snippet.new(
    Cogl.SnippetHook.FRAGMENT,
    declarations,
    null,
  );
  snippet.set_replace(body);
  return snippet;
};
