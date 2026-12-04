
import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font
} from "@react-pdf/renderer";

import type {
  Candidate,
  BrandSettings
} from "../types/candidate";


Font.register({
  family: "NotoSans",
  fonts: [
    {
      src: `${import.meta.env.BASE_URL}fonts/NotoSans-Regular.ttf`,
      fontWeight: 400
    },
    {
      src: `${import.meta.env.BASE_URL}fonts/NotoSans-Bold.ttf`,
      fontWeight: 700
    }
  ]
});


const styles = StyleSheet.create({
  page: {
    paddingTop: 42,
    paddingBottom: 55,
    paddingHorizontal: 42,
    fontFamily: "NotoSans",
    fontSize: 9,
    color: "#273244",
    backgroundColor: "#ffffff",
    lineHeight: 1.5
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 13,
    borderBottomWidth: 2,
    marginBottom: 25
  },

  brandName: {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: 1
  },

  brandSubtitle: {
    fontSize: 7,
    color: "#929cad",
    marginTop: 3
  },

  logo: {
    width: 38,
    height: 38,
    borderRadius: 8,
    color: "#ffffff",
    textAlign: "center",
    paddingTop: 10,
    fontSize: 11,
    fontWeight: 700
  },

  profileLabel: {
    fontSize: 7,
    color: "#929cad",
    letterSpacing: 1.3,
    marginBottom: 8
  },

  name: {
    fontSize: 23,
    fontWeight: 700,
    color: "#18243a",
    lineHeight: 1.5,
    marginBottom: 5
  },

  headline: {
    fontSize: 11,
    marginBottom: 13
  },

  contactBox: {
    backgroundColor: "#f5f7fa",
    padding: 10,
    borderRadius: 5,
    marginBottom: 8
  },

  contact: {
    fontSize: 8,
    color: "#667085",
    marginBottom: 2
  },

  section: {
    marginTop: 19
  },

  sectionTitle: {
    fontSize: 9,
    fontWeight: 700,
    letterSpacing: 1,
    marginBottom: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#e7ebf1"
  },

  paragraph: {
    fontSize: 9,
    color: "#536176",
    lineHeight: 1.65
  },

  experienceItem: {
    marginBottom: 14,
    padding: 13,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 7
  },

  experienceCompany: {
    fontSize: 11,
    fontWeight: 700,
    color: "#1e293b",
    marginBottom: 5
  },

  experienceRole: {
    fontSize: 9,
    fontWeight: 700,
    color: "#334155",
    marginBottom: 3
  },

  experiencePeriod: {
    fontSize: 8,
    color: "#8490a2",
    marginBottom: 9
  },

  experienceDetails: {
    fontSize: 8.5,
    color: "#536176",
    lineHeight: 1.65
  },

  itemTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: "#26354c",
    marginBottom: 3
  },

  meta: {
    fontSize: 8,
    color: "#8490a2",
    marginBottom: 5
  },

  tagContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },

  tag: {
    backgroundColor: "#f0f3f8",
    color: "#45536a",
    fontSize: 8,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 4
  },

  languageRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#edf0f4"
  },

  languageName: {
    fontSize: 9,
    fontWeight: 700
  },

  languageLevel: {
    fontSize: 8,
    color: "#8490a2"
  },

  footer: {
    position: "absolute",
    bottom: 23,
    left: 42,
    right: 42,
    borderTopWidth: 1,
    borderTopColor: "#e7ebf1",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    color: "#98a2b3",
    fontSize: 7
  }
});

function Section({
  title,
  color,
  children
}: {
  title: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color }]}>
        {title.toUpperCase()}
      </Text>
      {children}
    </View>
  );
}

export default function CandidateDocument({
  candidate,
  brand,
  anonymous
}: {
  candidate: Candidate;
  brand: BrandSettings;
  anonymous: boolean;
}) {
  const color = brand.primaryColor;

  const displayName = anonymous
    ? "Anonim Aday Profili"
    : `${candidate.firstName} ${candidate.lastName}`;

  return (
    <Document
      title={`Aday Profili - ${displayName}`}
      author={brand.companyName}
    >
      <Page size="A4" style={styles.page} wrap>

        {/* CORPORATE HEADER */}
        <View
          style={[
            styles.header,
            { borderBottomColor: color }
          ]}
          fixed
        >
          <View>
            <Text style={[styles.brandName, { color }]}>
              {brand.companyName}
            </Text>

            <Text style={styles.brandSubtitle}>
              PROFESSIONAL CANDIDATE PROFILE
            </Text>
          </View>

          <Text
            style={[
              styles.logo,
              { backgroundColor: color }
            ]}
          >
            {brand.logoText.slice(0, 3).toUpperCase()}
          </Text>
        </View>

        {/* CANDIDATE IDENTITY */}
        <View>
          <Text style={styles.profileLabel}>
            CANDIDATE INFORMATION
          </Text>

          <Text style={styles.name}>
            {displayName}
          </Text>

          <Text style={[styles.headline, { color }]}>
            {candidate.headline}
          </Text>

          {!anonymous && (
            <View style={styles.contactBox}>
              <Text style={styles.contact}>
                {candidate.city}, {candidate.country}
              </Text>

              <Text style={styles.contact}>
                {candidate.email}  •  {candidate.phone}
              </Text>
            </View>
          )}
        </View>

        {/* SUMMARY */}
        <Section title="Profesyonel Özet" color={color}>
          <Text style={styles.paragraph}>
            {candidate.summary}
          </Text>
        </Section>

        {/* EXPERIENCE */}
        <Section title="İş Deneyimi" color={color}>
          {candidate.experience.map((item, index) => (
            <View
              key={index}
              style={styles.experienceItem}
            >
              <Text style={styles.experienceCompany}>
                {item.company}
              </Text>

              <Text style={styles.experienceRole}>
                {item.role}
              </Text>

              <Text style={styles.experiencePeriod}>
                {item.period}
              </Text>

              <Text style={styles.experienceDetails}>
                {item.details}
              </Text>
            </View>
          ))}
        </Section>

        {/* EDUCATION */}
        <Section title="Eğitim" color={color}>
          {candidate.education.map((item, index) => (
            <View key={index} style={{ marginBottom: 10 }} wrap={false}>
              <Text style={styles.itemTitle}>
                {item.degree}
              </Text>

              <Text style={styles.meta}>
                {item.institution}  •  {item.period}
              </Text>
            </View>
          ))}
        </Section>

        {/* SKILLS */}
        <Section title="Yetkinlikler" color={color}>
          <View style={styles.tagContainer}>
            {candidate.skills.map((skill) => (
              <Text key={skill} style={styles.tag}>
                {skill}
              </Text>
            ))}
          </View>
        </Section>

        {/* LANGUAGES */}
        <Section title="Yabancı Diller" color={color}>
          {candidate.languages.map((language) => (
            <View
              key={language.name}
              style={styles.languageRow}
            >
              <Text style={styles.languageName}>
                {language.name}
              </Text>

              <Text style={styles.languageLevel}>
                {language.level}
              </Text>
            </View>
          ))}
        </Section>

        {/* CERTIFICATES */}
        {candidate.certifications.length > 0 && (
          <Section title="Sertifikalar" color={color}>
            {candidate.certifications.map((cert) => (
              <Text
                key={cert}
                style={[styles.paragraph, { marginBottom: 5 }]}
              >
                • {cert}
              </Text>
            ))}
          </Section>
        )}

        {/* FOOTER */}
        <View style={styles.footer} fixed>
          <Text>
            {brand.companyName} • Confidential
          </Text>

          <Text
            render={({ pageNumber, totalPages }) =>
              `${pageNumber} / ${totalPages}`
            }
          />
        </View>

      </Page>
    </Document>
  );
}
