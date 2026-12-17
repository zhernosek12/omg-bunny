Add-Type -AssemblyName System.Drawing
$src = (Resolve-Path "$PSScriptRoot\..\tmp\weapons.png").Path
$outDir = (Resolve-Path "$PSScriptRoot\..\tmp").Path

$code = @'
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class Extractor {
    public static void Run(string path, string outDir) {
        var bmp = new Bitmap(path);
        int W = bmp.Width, H = bmp.Height;
        var data = bmp.LockBits(new Rectangle(0,0,W,H), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
        int stride = data.Stride;
        byte[] px = new byte[stride*H];
        Marshal.Copy(data.Scan0, px, 0, px.Length);
        bmp.UnlockBits(data);

        bool[] mask = new bool[W*H];
        for (int y=0;y<H;y++) for (int x=0;x<W;x++)
            if (px[y*stride+x*4+3] > 20) mask[y*W+x] = true;

        int D = 1;
        bool[] m2 = new bool[W*H];
        for (int y=0;y<H;y++) for (int x=0;x<W;x++) {
            if (!mask[y*W+x]) continue;
            int y0=Math.Max(0,y-D), y1=Math.Min(H-1,y+D);
            int x0=Math.Max(0,x-D), x1=Math.Min(W-1,x+D);
            for (int yy=y0;yy<=y1;yy++) for (int xx=x0;xx<=x1;xx++) m2[yy*W+xx]=true;
        }

        int[] comp = new int[W*H];
        int cid = 0;
        var boxes = new List<int[]>();
        var stack = new Stack<int>();
        for (int y=0;y<H;y++) for (int x=0;x<W;x++) {
            if (!m2[y*W+x] || comp[y*W+x]!=0) continue;
            cid++;
            stack.Push(y*W+x);
            int minX=x,minY=y,maxX=x,maxY=y,count=0;
            while (stack.Count>0) {
                int p = stack.Pop();
                if (comp[p]!=0 || !m2[p]) continue;
                comp[p]=cid; count++;
                int py = p/W, pxx = p%W;
                if (pxx<minX)minX=pxx; if (pxx>maxX)maxX=pxx;
                if (py<minY)minY=py; if (py>maxY)maxY=py;
                if (pxx+1<W) stack.Push(p+1);
                if (pxx-1>=0) stack.Push(p-1);
                if (py+1<H) stack.Push(p+W);
                if (py-1>=0) stack.Push(p-W);
            }
            if (count>800) boxes.Add(new int[]{minX,minY,maxX,maxY,count,cid});
        }

        boxes.Sort((a,b)=>{
            int cya=(a[1]+a[3])/2, cyb=(b[1]+b[3])/2;
            int ra=cya/180, rb=cyb/180;
            if (ra!=rb) return ra-rb;
            return a[0]-b[0];
        });

        int idx=0;
        foreach (var b in boxes) {
            idx++;
            int minX=b[0], minY=b[1], maxX=b[2], maxY=b[3];
            int w = maxX-minX+1, h = maxY-minY+1;
            Bitmap outB = new Bitmap(w, h, PixelFormat.Format32bppArgb);
            // copy only pixels of original mask (not dilation), to preserve edges cleanly, but fallback to copy all alpha
            using (Graphics g = Graphics.FromImage(outB)) {
                g.Clear(Color.Transparent);
            }
            var outData = outB.LockBits(new Rectangle(0,0,w,h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
            int os = outData.Stride;
            byte[] obuf = new byte[os*h];
            for (int yy=0; yy<h; yy++) for (int xx=0; xx<w; xx++) {
                int sx = minX+xx, sy = minY+yy;
                int sidx = sy*stride + sx*4;
                int didx = yy*os + xx*4;
                // include pixel if belongs to this component OR has real alpha
                if (px[sidx+3] > 10) {
                    obuf[didx]   = px[sidx];
                    obuf[didx+1] = px[sidx+1];
                    obuf[didx+2] = px[sidx+2];
                    obuf[didx+3] = px[sidx+3];
                }
            }
            Marshal.Copy(obuf, 0, outData.Scan0, obuf.Length);
            outB.UnlockBits(outData);
            string name = string.Format("{0}/sprite_{1:D2}.png", outDir.Replace("\\","/"), idx);
            outB.Save(name, ImageFormat.Png);
        }
    }
}
'@
Add-Type -TypeDefinition $code -ReferencedAssemblies System.Drawing
[Extractor]::Run($src, $outDir)
Write-Output "done"
