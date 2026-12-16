"""Build the coverage edition without rewriting historical worksheet parts."""
import argparse
import importlib.util
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent
def load(name):
    spec = importlib.util.spec_from_file_location(name, HERE / (name + ".py"))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output_directory", type=Path)
    out = parser.parse_args().output_directory.resolve()
    out.mkdir(parents=True, exist_ok=True)
    plan = json.loads((HERE / "extension-plan.json").read_text(encoding="utf-8"))
    reserve = json.loads((HERE.parents[1] / "art/infernal-versus/production/reserve-assets.json").read_text(encoding="utf-8"))
    coverage = json.loads((HERE / "ASSET_COVERAGE.json").read_text(encoding="utf-8"))
    data = []
    def add(name, key, headers, rows):
        rows = [tuple("" if v is None else str(v) for v in row) for row in rows]
        assert all(len(row) == len(headers) for row in rows), name
        data.append((name, key, headers, rows, [32] * len(headers), 55))
    add("Audit synthèse", "AuditCoverageSummary", ["Indicateur","Valeur","Qualification"], [
        ("Identités",len(plan["roster"]),"Registre documentaire"),
        ("Sélection",plan["meta"]["currentRuntime"]["fighters"],"Déclaré runtime"),
        ("Kits génériques",plan["meta"]["currentRuntime"]["sharedExhibitionRows"],"À individualiser"),
        ("Réserve",len(reserve["assets"]),"Statique ou archive selon fiche"),
        ("Arènes",plan["meta"]["currentRuntime"]["stages"],"Déclaré runtime"),
        ("Fidélité 1:1","Non certifiée","Revue visuelle nécessaire")])
    add("Audit identités","AuditCoverageIdentities",["ID","Nom","Univers","Continuité","Canon","Rôle","Sélection","Kit","Atlas","Rangée","Référence"],[
        (x["id"],x["name"],x["franchise"],x["continuity"],x["canon"],x["role"],x.get("versus",{}).get("selectable"),x.get("versus",{}).get("kit"),x.get("versus",{}).get("sheet"),x.get("versus",{}).get("row"),x.get("reference")) for x in plan["roster"]])
    add("Audit réserve","AuditCoverageReserve",["ID","Nom","Type","Statut","Export","Fidélité"],[(x["id"],x["name"],x["kind"],x.get("runtimeStatus"),x.get("export"),x.get("fidelityOneToOneCertified")) for x in reserve["assets"]])
    add("Audit variantes","AuditCoverageVariants",["ID","Porteur","Nom","Type","Statut","Référence","Reste"],[(x["id"],x["fighter"],x["name"],x["type"],x["status"],x.get("reference"),x.get("currentStaticCoverage",x.get("requirements"))) for x in plan["variants"]])
    add("Audit arènes historiques","AuditCoverageStages",["ID","Nom","Statut","ID moteur","Asset"],[(x["id"],x["name"],x["status"],x.get("runtimeId"),x.get("asset")) for x in plan["stages"]])
    add("Audit effets","AuditCoverageEffects",["Porteur","ID","Image","Comportement"],[(x["fighter"],x["id"],x["image"],x["behavior"]) for x in coverage["attackEffects"]])
    add("Audit techniques","AuditCoverageMoves",["ID","Porteur","Nom","Statut","Preuve"],[(x["id"],x.get("fighter"),x.get("name"),x.get("status"),x.get("evidence")) for x in plan["techniques"]])
    add("Audit parcours","AuditCoverageRoutes",["ID","Titre","Type","Casting","Statut"],[(x["id"],x["title"],x["kind"],x.get("cast"),x.get("status")) for x in plan["campaigns"]])
    add("Audit sources","AuditCoverageSources",["ID","Type","Titre","Date ou chemin","Qualification","URL"],plan["sources"])
    # Read the supplemental annex as a separate documentary register.
    specials = (HERE / "FRANCHISE_COVERAGE_SPECIALS_2026-12-15.md").read_text(encoding="utf-8")
    supplemental = []
    candidates = []
    for line in specials.splitlines():
        if not line.startswith("| "):
            continue
        cells = [v.strip() for v in line.strip("|").split("|")]
        if cells[0].startswith(("HB-SHORT-", "HH-PILOT", "HB-PILOT", "MV-")):
            supplemental.append(cells if len(cells) == 4 else [cells[0], cells[1], "", cells[2]])
        elif cells[0] == "Eddie":
            candidates.append(cells)
    add("Audit productions spéciales","AuditCoverageSpecials",["ID","Production","Cibles","Statut"],supplemental)
    add("Audit candidats absents","AuditCoverageCandidates",["Nom","Rapprochement","Action"],candidates)
    links = {}
    for asset in reserve["assets"]:
        if asset.get("sourceIdentityId"):
            links.setdefault(asset["sourceIdentityId"], []).append(asset)
    add("Audit liens identités","AuditCoverageIdentityLinks",["ID","Nom","Univers","Kit","Réserves liées","IDs réserve"],[
        (x["id"],x["name"],x["franchise"],x.get("versus",{}).get("kit"),len(links.get(x["id"],[])),"; ".join(a["id"] for a in links.get(x["id"],[]))) for x in plan["roster"]])
    add("Audit banques animation","AuditCoverageAnimationBanks",["ID","Nom","Univers","Banque","Chemin déclaré","Rangée","Qualification"],[
        (x["id"],x["name"],x["franchise"],bank,
         x["versus"]["sheet"] if bank=="base" else "/assets/sprites/"+("hazbin" if x["franchise"]=="Hazbin Hotel" else "helluva")+"/animation/v1/"+bank+"/"+Path(x["versus"]["sheet"]).stem+"-"+bank+".png",
         x["versus"]["row"],"Contrat de chemin, poses non inspectées")
        for x in plan["roster"] if x.get("versus",{}).get("selectable")
        for bank in ("base","movement","offense","reaction","taunt","jump","crouch","recoil")])
    add("Audit cinématiques","AuditCoverageCinematics",["ID","Nom","Univers","Type","Qualification"],[
        (x["id"],x["name"],x["franchise"],kind,"Fallback atlas principal" if x["franchise"]=="Helluva Boss" else "Banque déclarée, poses non inspectées")
        for x in plan["roster"] if x.get("versus",{}).get("selectable") for kind in ("intro","victory","draw")])
    import re
    source = (HERE.parents[1] / "src/lib/pentagram-stages.ts").read_text(encoding="utf-8")
    pattern = r"""^\s{2,4}id: (['"])(.*?)\1,\s*\n(?:\s*spoilerTier: ['"][^'"]+['"],\s*\n)?\s*name: (['"])(.*?)\3,"""
    stages = [(m[1],m[3]) for m in re.findall(pattern,source,re.M)]
    assert len(stages) == len({x[0] for x in stages}) == plan["meta"]["currentRuntime"]["stages"]
    aliases = {"spring-broken-beach":"human-beach","vox-office-s2":"vox-tower","sinsmas-frozen-pavilion":"hb-ice-palace","australia-desert-s3":"hb-australia","auction-glass-hall-s3":"hb-auction"}
    historical = {x["id"]:x for x in plan["stages"]}
    stage_rows = []
    matched = set()
    for ident,name in stages:
        match = next((x for x in plan["stages"] if x.get("runtimeId")==ident or x["id"]==ident),None)
        if not match and ident in aliases:
            match = historical[aliases[ident]]
            assert ident in match["asset"]
        if match:
            matched.add(match["id"])
        stage_rows.append((ident,name,match["id"] if match else "", "Rapproché" if match else "Déclaré moteur, fiche historique absente"))
    add("Audit arènes moteur","AuditCoverageRuntimeStages",["ID moteur","Nom","ID historique","Statut"],stage_rows)
    add("Audit arènes non raccordées","AuditCoverageUnmappedStages",["ID","Nom","Statut","Asset"],[(x["id"],x["name"],x["status"],x.get("asset")) for x in plan["stages"] if x["id"] not in matched])
    equipment = (HERE / "FRANCHISE_COVERAGE_EQUIPMENT_2026-12-16.md").read_text(encoding="utf-8")
    targets = []
    for line in equipment.splitlines():
        if line.startswith("| "):
            cells = [v.strip() for v in line.strip("|").split("|")]
            if cells[0].startswith(("VEH-", "MNT-", "MEC-", "WPN-")):
                targets.append(cells)
    add("Audit équipements présents","AuditCoverageEquipment",["ID","Nom","Type","Statut","Export"],[(x["id"],x["name"],x["kind"],x["runtimeStatus"],x["export"]) for x in reserve["assets"] if x["kind"] in ("machine","projectile","prop")])
    add("Audit véhicules et arsenal","AuditCoverageEquipmentTargets",["ID","Nom","Source indicative","Type","État"],targets)
    boss_doc = (HERE / "FRANCHISE_COVERAGE_BOSSES_2026-12-16.md").read_text(encoding="utf-8")
    roster = {x["id"]:x for x in plan["roster"]}
    boss_rows = []
    for line in boss_doc.splitlines():
        if line.startswith("| "):
            cells = [v.strip() for v in line.strip("|").split("|")]
            if cells[0] in roster:
                boss_rows.append((*cells,roster[cells[0]].get("versus",{}).get("kit","")))
    assert len(boss_rows) == 18
    add("Audit boss et phases","AuditCoverageBosses",["ID","Nom","État","Cible","Kit actuel"],boss_rows)
    faction_doc = (HERE / "FRANCHISE_COVERAGE_FACTIONS_2026-12-16.md").read_text(encoding="utf-8")
    faction_rows = []
    for line in faction_doc.splitlines():
        if line.startswith("| "):
            cells = [v.strip() for v in line.strip("|").split("|")]
            if cells[1] in roster:
                faction_rows.append(cells)
    assert len(faction_rows) == 33
    add("Audit factions ennemies","AuditCoverageFactions",["Groupe","ID","Nom","Kit","Cibles"],faction_rows)
    add("Audit ennemis réserve","AuditCoverageEnemyReserve",["ID","Nom","Type","Statut","Identité","Export"],[(x["id"],x["name"],x["kind"],x["runtimeStatus"],x.get("sourceIdentityId",""),x.get("export","")) for x in reserve["assets"] if x["kind"] in ("enemy_base","support_base")])
    add("Audit incarnations livrées","AuditCoverageIncarnations",["ID","Nom","Asset","Continuité","Statut","Cycles","Fidélité certifiée","Export"],[(x["id"],x["name"],a["assetId"],a.get("continuity"),a.get("runtimeStatus"),a.get("animationCycles"),"Oui" if a.get("fidelityOneToOneCertified") else "Non",a.get("export")) for x in plan["roster"] for a in x.get("staticIncarnations",[])])
    wardrobe_doc = (HERE / "FRANCHISE_COVERAGE_WARDROBE_2026-12-16.md").read_text(encoding="utf-8")
    wardrobe_rows = []
    for line in wardrobe_doc.splitlines():
        if line.startswith("| "):
            cells = [v.strip() for v in line.strip("|").split("|")]
            if cells[0] != "Identité":
                wardrobe_rows.append((*cells, "Identité présente" if cells[0] in roster else "Identité à vérifier"))
    assert len(wardrobe_rows) == len({(x[0],x[1]) for x in wardrobe_rows})
    add("Audit garde robe moteur","AuditCoverageWardrobe",["ID","Costume","Couverture","Origine","Rapprochement"],wardrobe_rows)
    add("Audit lacunes poses","AuditCoveragePoseGaps",["ID","Lacune","Priorité proposée"],[
        ("hb_stella","Portrait historique de remplacement","P0"),
        ("hz_katie_killjoy","Fallback poses clés","P1"),
        ("hz_tom_trench","Fallback poses clés","P1"),
        ("hb_mammon","Fallback poses clés","P1"),
        ("hb_vortex","Fallback poses clés","P1"),
        ("hb_glitz","Fallback poses clés","P1"),
        ("hb_glam","Fallback poses clés et attaque individuelle non déclarée","P1"),
        ("carmilla","Costume cheveux lâchés : crouch non déclaré","P1")])
    add("Audit kits à individualiser","AuditCoverageKitBacklog",["ID","Nom","Univers","Importance","Rôle","Kit proposé","Priorité proposée"],[(x["id"],x["name"],x["franchise"],x["tier"],x["role"],x.get("proposedKit"),"P1" if x["tier"]=="Secondaire" else "P2") for x in plan["roster"] if x.get("versus",{}).get("kit")=="exhibition"])
    atlas_rows = [(x["versus"]["sheet"],x["versus"]["row"],x["id"],x["name"],x["versus"]["kit"]) for x in plan["roster"] if x.get("versus",{}).get("selectable")]
    assert len(atlas_rows) == len({(x[0],x[1]) for x in atlas_rows})
    add("Audit atlas et rangées","AuditCoverageAtlases",["Atlas","Rangée","ID","Nom","Kit"],atlas_rows)
    physical = []
    for x in sorted({row[0] for row in atlas_rows}):
        p = HERE.parents[1] / "public" / x.lstrip("/")
        physical.append((x,"Présent" if p.is_file() else "Absent",p.stat().st_size if p.is_file() else 0))
    add("Audit fichiers atlas","AuditCoverageAtlasFiles",["Chemin","Présence physique","Octets"],physical)
    animation_paths = set()
    for x in plan["roster"]:
        if not x.get("versus",{}).get("selectable"):
            continue
        collection = "hazbin" if x["franchise"] == "Hazbin Hotel" else "helluva"
        stem = Path(x["versus"]["sheet"]).stem
        for bank in ("movement","offense","reaction","taunt","jump","crouch","recoil"):
            animation_paths.add((collection,bank,f"/assets/sprites/{collection}/animation/v1/{bank}/{stem}-{bank}.png"))
    def physical_row(path):
        p = HERE.parents[1] / "public" / path.lstrip("/")
        return ("Présent" if p.is_file() else "Absent",p.stat().st_size if p.is_file() else 0)
    add("Audit fichiers animation","AuditCoverageAnimationFiles",["Collection","Banque","Chemin","Présence","Octets"],[(collection,bank,path,*physical_row(path)) for collection,bank,path in sorted(animation_paths)])
    add("Audit fichiers réserve","AuditCoverageReserveFiles",["ID","Type","Export","Présence","Octets"],[(x["id"],x["kind"],x["export"],*physical_row(x["export"].removeprefix("public/"))) for x in reserve["assets"]])
    missing_files = []
    for path in sorted({row[0] for row in atlas_rows} | {row[2] for row in animation_paths} | {x["export"].removeprefix("public/") for x in reserve["assets"]}):
        status, size = physical_row(path)
        if status == "Absent" or size == 0:
            missing_files.append((path,status,size))
    add("Audit fichiers manquants","AuditCoverageMissingFiles",["Chemin","Statut","Octets"],missing_files)
    print("Physical asset audit: missing or empty paths =", len(missing_files))
    import hashlib
    by_hash = {}
    for path in sorted({row[0] for row in atlas_rows} | {row[2] for row in animation_paths} | {x["export"].removeprefix("public/") for x in reserve["assets"]}):
        p = HERE.parents[1] / "public" / path.lstrip("/")
        if p.is_file():
            digest = hashlib.sha256(p.read_bytes()).hexdigest()
            by_hash.setdefault(digest, []).append(path)
    duplicates = [(digest,len(paths),path) for digest,paths in sorted(by_hash.items()) if len(paths)>1 for path in paths]
    add("Audit doublons binaires","AuditCoverageBinaryDuplicates",["SHA256","Nombre de chemins","Chemin"],duplicates)
    print("Physical asset audit: identical-content groups =",sum(len(paths)>1 for paths in by_hash.values()))
    import struct
    image_rows = []
    for path in sorted({row[0] for row in atlas_rows} | {row[2] for row in animation_paths}):
        p = HERE.parents[1] / "public" / path.lstrip("/")
        if not p.is_file():
            image_rows.append((path,0,0,"Absent"))
            continue
        with p.open("rb") as stream:
            header = stream.read(24)
        if len(header)==24 and header[:8]==b"\\x89PNG\\r\\n\\x1a\\n" and header[12:16]==b"IHDR":
            w,h = struct.unpack(">II",header[16:24])
            image_rows.append((path,w,h,"En-tête PNG valide" if w and h else "Dimensions invalides"))
        else:
            image_rows.append((path,0,0,"En-tête PNG invalide"))
    add("Audit dimensions atlas","AuditCoverageAtlasDimensions",["Chemin","Largeur","Hauteur","Contrôle"],image_rows)
    print("Physical asset audit: invalid atlas headers =",sum(row[3]!="En-tête PNG valide" for row in image_rows))
    legacy_doc = (HERE / "FRANCHISE_COVERAGE_LEGACY_2026-12-16.md").read_text(encoding="utf-8")
    legacy_rows = []
    for line in legacy_doc.splitlines():
        if line.startswith("| HH-") or line.startswith("| HB-"):
            legacy_rows.append([v.strip() for v in line.strip("|").split("|")])
    add("Audit continuités historiques","AuditCoverageLegacy",["ID","Production","Continuité","Cibles"],legacy_rows)
    reference_rows = [(x["id"],x["name"],x["franchise"],x.get("continuity"),x.get("canon"),x.get("reference"),x.get("source"),"Épisode explicite" if re.search(r"\bS\d+\s*E\s*\d+|\bepisode\s*\d+|\bépisode\s*\d+",x.get("reference",""),re.I) else "Référence à préciser") for x in plan["roster"]]
    add("Audit précision références","AuditCoverageReferencePrecision",["ID","Nom","Univers","Continuité","Canon","Référence","Source","Précision"],reference_rows)
    add("Audit classification canon","AuditCoverageCanonClassification",["ID","Nom","Continuité","Référence","Canon déclaré","Action"],[(x["id"],x["name"],x.get("continuity"),x.get("reference"),x.get("canon"),"Vérifier la nature de la source et la continuité") for x in plan["roster"] if x["franchise"]=="Helluva Boss"])
    special_identities = [x for x in plan["roster"] if x["franchise"]=="Helluva Boss" and x.get("continuity")=="specials"]
    add("Audit identités des courts","AuditCoverageShortIdentities",["ID","Nom","Référence","Kit"],[(x["id"],x["name"],x.get("reference"),x.get("versus",{}).get("kit")) for x in special_identities])
    short_rows = []
    for row in supplemental:
        if not row[0].startswith("HB-SHORT-") or row[0].endswith("+"):
            continue
        members = [x for x in special_identities if row[1].casefold() in x.get("reference","").casefold()]
        short_rows.append((row[0],row[1],len(members),"; ".join(x["id"] for x in members),row[2],"Casting incomplet à vérifier"))
    add("Audit couverture des courts","AuditCoverageShortCoverage",["ID","Production","Identités spécifiques","IDs","Cibles","Statut"],short_rows)
    campaign_rows = []
    campaign_members = set()
    for x in plan["campaigns"]:
        members = [v.strip() for v in x.get("cast","").split(",") if v.strip() in roster]
        campaign_members.update(members)
        campaign_rows.append((x["id"],x["title"],x["kind"],x["status"],len(members),", ".join(members),x.get("acceptance")))
    add("Audit casting campagnes","AuditCoverageCampaignCast",["ID","Titre","Type","Statut","Identités liées","Casting","Acceptation"],campaign_rows)
    add("Audit casting non raccordé","AuditCoverageUnlinkedCast",["ID","Nom","Univers","Rôle"],[(x["id"],x["name"],x["franchise"],x["role"]) for x in plan["roster"] if x["id"] not in campaign_members])
    episode_rows = []
    for e in plan["campaigns"]:
        if e["kind"] != "Archive épisode":
            continue
        m = re.search(r"S(\d+)E(\d+)",e["id"])
        members = []
        if m:
            pattern = rf"\bS0*{int(m[1])}\s*E0*{int(m[2])}\b"
            members = [x for x in plan["roster"] if x["franchise"]==e["franchise"] and re.search(pattern,x.get("reference",""),re.I)]
        episode_rows.append((e["id"],e["title"],len(members),", ".join(x["id"] for x in members),", ".join(x["name"] for x in members)))
    add("Audit casting épisodes","AuditCoverageEpisodeCast",["ID","Épisode","Nombre","Identités","Noms"],episode_rows)
    add("Audit variantes à produire","AuditCoverageVariantBacklog",["ID","Personnage","Variante","Type","Référence","Exigences","Priorité"],[(x["id"],x["fighter"],x["name"],x["type"],x.get("reference"),x.get("requirements"),x.get("priority")) for x in plan["variants"] if x["status"]=="À produire"])
    add("Audit variantes partielles","AuditCoveragePartialVariants",["ID","Personnage","Variante","Asset","Couverture","Acceptation"],[(x["id"],x["fighter"],x["name"],x.get("staticProduction",{}).get("assetId") or x.get("qualificationV10",{}).get("assetId") or x.get("asset"),x.get("currentStaticCoverage"),x.get("acceptance")) for x in plan["variants"] if x["status"]=="Partiel"])
    add("Audit techniques moteur","AuditCoverageTechniqueRuntime",["ID","Personnage","Technique","Slot","Statut","Runtime","Portée","Durée ms","Action"],[(x["id"],x["fighter"],x["name"],x.get("slot"),x.get("status"),x.get("runtime"),x.get("reach"),x.get("durationMs"),x.get("next")) for x in plan["techniques"]])
    documented_fighters = {x["fighter"] for x in plan["techniques"]}
    add("Audit movesets non documentés","AuditCoverageMoveDocGaps",["ID","Nom","Univers","Kit","Rôle","Proposition"],[(x["id"],x["name"],x["franchise"],x["versus"]["kit"],x.get("role"),x.get("proposedKit")) for x in plan["roster"] if x.get("versus",{}).get("selectable") and x["id"] not in documented_fighters])
    external_doc = (HERE / "FRANCHISE_COVERAGE_EXTERNAL_CANDIDATES_2026-12-16.md").read_text(encoding="utf-8")
    external_rows = []
    for line in external_doc.splitlines():
        if line.startswith("| "):
            cells = [v.strip() for v in line.strip("|").split("|")]
            if cells[0] != "Candidat":
                external_rows.append((*cells,"Présent" if cells[1] else "Alias à vérifier" if cells[2] else "Candidat absent"))
    add("Audit candidats externes","AuditCoverageExternalCandidates",["Candidat","ID exact","Correspondances partielles","Statut"],external_rows)
    add("Audit identités historiques","AuditCoverageLegacyIdentities",["ID","Nom","Continuité","Canon","Référence"],[(x["id"],x["name"],x.get("continuity"),x.get("canon"),x.get("reference")) for x in plan["roster"] if re.search(r"pilot|legacy|concept|merchandise"," ".join(str(x.get(k,"")) for k in ("continuity","canon","reference")),re.I)])
    add("Audit archives narratives","AuditCoverageNarrativeAssets",["ID","Nom","Cadrage","Statut","Export"],[(x["id"],x["name"],x.get("frameCoverage"),x.get("runtimeStatus"),x.get("export")) for x in reserve["assets"] if x["kind"]=="narrative_archive"])
    add("Production arènes manquantes","AuditCoverageStageProduction",["ID","Nom","Priorité","Référence","Design","Blocage","Livrables"],[(x["id"],x["name"],x.get("priority"),x.get("reference"),x.get("design"),x.get("referenceQualification","Référence à confirmer"),"Fond; plan intermédiaire; premier plan; collisions; miniature; éclairage") for x in plan["stages"] if "produire" in x["status"].lower()])
    add("Production équipements","AuditCoverageEquipmentProduction",["ID","Nom","Type","Cadrage","Statut","Contrôle"],[(x["id"],x["name"],x["kind"],x.get("frameCoverage"),x.get("runtimeStatus"),"Échelle; articulations; collision; phases" if x["kind"]=="machine" else "Trajectoire; collision; impact; disparition" if x["kind"]=="projectile" else "Pivot; porteur; pose; collision si applicable") for x in reserve["assets"] if x["kind"] in ("machine","projectile","prop")])
    add("Production projectiles","AuditCoverageProjectileProduction",["Porteur","ID","Image","Attaques","Comportement","Partage","Contrôle"],[(x["fighter"],x["id"],x["image"],", ".join(x["attacks"]),x["behavior"],sum(y["image"]==x["image"] for y in coverage["attackEffects"]),"Entité; trajectoire; collision; durée; impact selon type") for x in coverage["attackEffects"]])
    add("Production poses individuelles","AuditCoverageIndividualPoseGaps",["ID","Personnage","Pose non déclarée","Banque potentielle"],[(x["id"],x["name"],k,x.get("animationBanks",{}).get({"ready":"movement","guard":"reaction","lightContact":"offense","hit":"reaction"}[k])) for x in coverage["fighters"] for k in ("ready","guard","lightContact","hit") if not x.get("individual",{}).get(k)])
    add("Production illustrations récit","AuditCoverageStoryIllustrationGaps",["ID","Personnage","Illustration non déclarée"],[(x["id"],x["name"],k) for x in coverage["fighters"] for k in ("intro","rival","ending") if not x.get("story",{}).get(k)])
    add("Production poses finishers","AuditCoverageFinisherPoseGaps",["ID","Personnage","Pose dédiée","Accessoire séparé"],[(x["id"],x["name"],x.get("finisherKeyPose"),x.get("separatedFinishProp")) for x in coverage["fighters"] if not x.get("finisherKeyPose")])
    add("Audit lieux candidats","AuditCoverageLocationCandidates",["Lieu","Arène voisine ou alias potentiel"],[["Rosie's Emporium","cannibal-town-square"],["Consent nightclub","aucun rapprochement évident"],["Valentino film studio","vee-broadcast-studio (lieu distinct à vérifier)"],["Hotel guest bedroom","hotel-lobby / hotel-bar (pièce distincte)"],["Heaven zoo","heaven-court / hh-heaven-gates (lieu distinct)"],["Lucifer residence","aucun rapprochement évident"],["Blitzø apartment","blitz-sinsmas-dream-s2 (vision, non équivalent)"],["Stolas bedroom","stolas-palace (pièce distincte)"],["Harvest Moon Festival arena","wrath-ranch (festival à distinguer)"],["Loo Loo Land funhouse","looloo-land (sous-zone)"],["Loopty Goopty laboratory","aucun rapprochement évident"],["Camp lake","unhappy-campers-boathouse-s2 (extérieur distinct)"],["Hollywood television studio","seeing-stars-overlook (lieu distinct)"],["Human hospital","sloth-hospital (autre lieu)"],["Greed city streets","aucun rapprochement évident"],["Moxxie childhood home interior","crimson-mansion / crimson-dining-room-s2 (doublon possible)"],["Emberlynn bedroom","aucun rapprochement évident"],["Antarctica research station","aucun rapprochement évident"]])
    creature_ids = {"hz_razzle","hz_dazzle","hz_keekee","hz_fat_nuggets","hz_shok_wav","hz_egg_boiz","hb_loo_loo","hb_bombproof","hb_catfish_monster","hb_elder_jaws"}
    add("Audit créatures montures","AuditCoverageCreatureMounts",["ID","Nom","Kit","Asset","Variantes déclarées"],[(x["id"],x["name"],x.get("versus",{}).get("kit"),x.get("asset"),"; ".join(v["name"]+" ("+v["status"]+")" for v in plan["variants"] if v["fighter"]==x["id"])) for x in plan["roster"] if x["id"] in creature_ids])
    base = load("build-versus-roster-workbook")
    with TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        subprocess.run([sys.executable,str(HERE / "build-versus-roster-workbook.py"),str(tmp)],check=True)
        donor = tmp / "audit.xlsx"
        base.donor(donor,data)
        target = out / "INFERNAL_VERSUS_BIBLE_COVERAGE.xlsx"
        report = out / "coverage-workbook-check.json"
        subprocess.run([sys.executable,str(HERE / "append-production-workbook.py"),str(tmp / plan["meta"]["currentRuntime"]["workbook"]["file"]),str(donor),str(target),str(report),"74",data[0][0],"rCoverageAudit"],check=True)
        result = json.loads(report.read_text(encoding="utf-8"))
        assert result["finalSheetCount"] == 129
        assert result["preservedWorksheetXmlParts"] == 74
        assert result["addedSheets"] == [x[0] for x in data]
        with ZipFile(target) as book:
            ns = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
            for index, (_,_,headers,rows,_,_) in enumerate(data,75):
                root = ET.fromstring(book.read(f"xl/worksheets/sheet{index}.xml"))
                actual = [tuple("".join(c.itertext()) for c in row) for row in root.find(ns+"sheetData")]
                assert actual == [tuple(headers),*rows], index
    print(target)

if __name__ == "__main__":
    main()
